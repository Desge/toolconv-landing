export interface ExifSummaryField {
  key: string;
  labelEn: string;
  labelZh: string;
  value: string;
  sensitive?: boolean;
}

export interface ExifSummary {
  isJpeg: boolean;
  hasExif: boolean;
  hasGps: boolean;
  make?: string;
  model?: string;
  software?: string;
  dateTime?: string;
  orientation?: number;
  artist?: string;
  copyright?: string;
  fields: ExifSummaryField[];
}

function readAsciiString(view: DataView, start: number, maxLength: number): string {
  const end = Math.min(view.byteLength, start + maxLength);
  let text = "";
  for (let i = start; i < end; i += 1) {
    const code = view.getUint8(i);
    if (code === 0) break;
    if (code >= 0x20 && code <= 0x7e) text += String.fromCharCode(code);
  }
  return text.trim();
}

function readTiffTagString(
  view: DataView,
  tiffStart: number,
  entryOffset: number,
  type: number,
  count: number,
  littleEndian: boolean,
): string {
  if (type !== 2 || count <= 0) return "";
  const valueOffset = count <= 4 ? entryOffset + 8 : tiffStart + view.getUint32(entryOffset + 8, littleEndian);
  if (valueOffset < tiffStart || valueOffset >= view.byteLength) return "";
  return readAsciiString(view, valueOffset, count);
}

function readTiffUint16(view: DataView, entryOffset: number, littleEndian: boolean): number | undefined {
  if (entryOffset + 10 > view.byteLength) return undefined;
  return view.getUint16(entryOffset + 8, littleEndian);
}

function readTiffUint32(view: DataView, entryOffset: number, littleEndian: boolean): number | undefined {
  if (entryOffset + 12 > view.byteLength) return undefined;
  return view.getUint32(entryOffset + 8, littleEndian);
}

/**
 * 纯浏览器端零依赖使用 DataView 解析 JPEG APP1/EXIF 段，提取导出时将被剥离的敏感字段摘要。
 */
export function parseJpegExifSummary(buffer: ArrayBuffer): ExifSummary {
  const view = new DataView(buffer);
  if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) {
    return { isJpeg: false, hasExif: false, hasGps: false, fields: [] };
  }

  let offset = 2;
  let tiffStart = -1;
  let app1End = 0;

  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset, false);
    if (marker === 0xffda || marker === 0xffd9) break; // SOS 或 EOI，元数据段已结束
    if ((marker & 0xff00) !== 0xff00) break;
    if (marker === 0xffff) {
      offset += 1;
      continue;
    }

    const segmentLength = view.getUint16(offset + 2, false);
    if (segmentLength < 2 || offset + 2 + segmentLength > view.byteLength) break;

    if (marker === 0xffe1 && segmentLength >= 14) {
      const header = readAsciiString(view, offset + 4, 6);
      if (header === "Exif" && view.getUint8(offset + 8) === 0 && view.getUint8(offset + 9) === 0) {
        tiffStart = offset + 10;
        app1End = offset + 2 + segmentLength;
        break;
      }
    }

    offset += 2 + segmentLength;
  }

  if (tiffStart === -1 || tiffStart + 8 > app1End) {
    return { isJpeg: true, hasExif: false, hasGps: false, fields: [] };
  }

  const byteOrder = view.getUint16(tiffStart, false);
  const littleEndian = byteOrder === 0x4949;
  if (!littleEndian && byteOrder !== 0x4d4d) {
    return { isJpeg: true, hasExif: false, hasGps: false, fields: [] };
  }
  if (view.getUint16(tiffStart + 2, littleEndian) !== 0x002a) {
    return { isJpeg: true, hasExif: false, hasGps: false, fields: [] };
  }

  const ifd0Offset = tiffStart + view.getUint32(tiffStart + 4, littleEndian);
  if (ifd0Offset + 2 > view.byteLength) {
    return { isJpeg: true, hasExif: true, hasGps: false, fields: [] };
  }

  let make = "";
  let model = "";
  let software = "";
  let dateTime = "";
  let dateTimeOriginal = "";
  let artist = "";
  let copyright = "";
  let orientation: number | undefined;
  let exifIfdPointer: number | undefined;
  let gpsIfdPointer: number | undefined;

  const entryCount = view.getUint16(ifd0Offset, littleEndian);
  for (let i = 0; i < entryCount; i += 1) {
    const entryOffset = ifd0Offset + 2 + i * 12;
    if (entryOffset + 12 > view.byteLength) break;
    const tag = view.getUint16(entryOffset, littleEndian);
    const type = view.getUint16(entryOffset + 2, littleEndian);
    const count = view.getUint32(entryOffset + 4, littleEndian);

    if (tag === 0x010f) make = readTiffTagString(view, tiffStart, entryOffset, type, count, littleEndian);
    else if (tag === 0x0110) model = readTiffTagString(view, tiffStart, entryOffset, type, count, littleEndian);
    else if (tag === 0x0112) orientation = readTiffUint16(view, entryOffset, littleEndian);
    else if (tag === 0x0131) software = readTiffTagString(view, tiffStart, entryOffset, type, count, littleEndian);
    else if (tag === 0x0132) dateTime = readTiffTagString(view, tiffStart, entryOffset, type, count, littleEndian);
    else if (tag === 0x013b) artist = readTiffTagString(view, tiffStart, entryOffset, type, count, littleEndian);
    else if (tag === 0x8298) copyright = readTiffTagString(view, tiffStart, entryOffset, type, count, littleEndian);
    else if (tag === 0x8769) exifIfdPointer = readTiffUint32(view, entryOffset, littleEndian);
    else if (tag === 0x8825) gpsIfdPointer = readTiffUint32(view, entryOffset, littleEndian);
  }

  if (exifIfdPointer !== undefined) {
    const exifIfdOffset = tiffStart + exifIfdPointer;
    if (exifIfdOffset + 2 <= view.byteLength) {
      const exifCount = view.getUint16(exifIfdOffset, littleEndian);
      for (let i = 0; i < exifCount; i += 1) {
        const entryOffset = exifIfdOffset + 2 + i * 12;
        if (entryOffset + 12 > view.byteLength) break;
        const tag = view.getUint16(entryOffset, littleEndian);
        const type = view.getUint16(entryOffset + 2, littleEndian);
        const count = view.getUint32(entryOffset + 4, littleEndian);
        if (tag === 0x9003 || (tag === 0x9004 && !dateTimeOriginal)) {
          const val = readTiffTagString(view, tiffStart, entryOffset, type, count, littleEndian);
          if (val) dateTimeOriginal = val;
        }
      }
    }
  }

  let hasGps = false;
  if (gpsIfdPointer !== undefined) {
    const gpsIfdOffset = tiffStart + gpsIfdPointer;
    if (gpsIfdOffset + 2 <= view.byteLength) {
      const gpsCount = view.getUint16(gpsIfdOffset, littleEndian);
      for (let i = 0; i < gpsCount; i += 1) {
        const entryOffset = gpsIfdOffset + 2 + i * 12;
        if (entryOffset + 12 > view.byteLength) break;
        const tag = view.getUint16(entryOffset, littleEndian);
        if (tag === 0x0001 || tag === 0x0002 || tag === 0x0003 || tag === 0x0004) {
          hasGps = true;
          break;
        }
      }
    }
  }

  const capturedAt = dateTimeOriginal || dateTime;
  const fields: ExifSummaryField[] = [];
  if (hasGps) {
    fields.push({ key: "gps", labelEn: "GPS location", labelZh: "GPS 位置信息", value: "Detected", sensitive: true });
  }
  if (capturedAt) {
    fields.push({ key: "datetime", labelEn: "Capture time", labelZh: "拍摄时间", value: capturedAt, sensitive: true });
  }
  if (make || model) {
    fields.push({ key: "camera", labelEn: "Camera", labelZh: "相机品牌 / 型号", value: [make, model].filter(Boolean).join(" ") });
  }
  if (software) {
    fields.push({ key: "software", labelEn: "Software", labelZh: "编辑软件", value: software });
  }
  if (artist) {
    fields.push({ key: "artist", labelEn: "Author / Artist", labelZh: "作者 / 拍摄者", value: artist, sensitive: true });
  }
  if (copyright) {
    fields.push({ key: "copyright", labelEn: "Copyright", labelZh: "版权信息", value: copyright });
  }
  if (typeof orientation === "number") {
    fields.push({ key: "orientation", labelEn: "Orientation", labelZh: "方向标记", value: String(orientation) });
  }

  return {
    isJpeg: true,
    hasExif: true,
    hasGps,
    make: make || undefined,
    model: model || undefined,
    software: software || undefined,
    dateTime: capturedAt || undefined,
    orientation,
    artist: artist || undefined,
    copyright: copyright || undefined,
    fields,
  };
}
