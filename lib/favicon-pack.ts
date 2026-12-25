export interface IconFrameInput {
  size: number;
  bytes: Uint8Array;
}

export interface FaviconPackEntry {
  size: number;
  filename: string;
  bytes: Uint8Array;
}

export const ICO_FRAME_SIZES = [16, 32, 48] as const;

/**
 * 按 ICO 容器规范打包 PNG 帧（Header + Directory Entries + PNG Payloads），不引入额外依赖。
 */
export function buildIcoContainer(frames: IconFrameInput[]): Uint8Array {
  const validFrames = frames
    .filter((frame) => frame.size >= 1 && frame.size <= 256 && frame.bytes.byteLength > 0)
    .sort((a, b) => a.size - b.size);

  if (!validFrames.length) {
    throw new Error("At least one PNG frame (1-256px) is required to build favicon.ico.");
  }

  const headerSize = 6;
  const entrySize = 16;
  const dataStart = headerSize + entrySize * validFrames.length;
  const totalBytes = dataStart + validFrames.reduce((sum, frame) => sum + frame.bytes.byteLength, 0);

  const output = new Uint8Array(totalBytes);
  const view = new DataView(output.buffer);

  // ICONDIR header: reserved(0), type(1=ICO), count
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true);
  view.setUint16(4, validFrames.length, true);

  let offset = dataStart;
  validFrames.forEach((frame, index) => {
    const entryOffset = headerSize + index * entrySize;
    const dimByte = frame.size === 256 ? 0 : frame.size;
    output[entryOffset] = dimByte;
    output[entryOffset + 1] = dimByte;
    output[entryOffset + 2] = 0; // color count
    output[entryOffset + 3] = 0; // reserved
    view.setUint16(entryOffset + 4, 1, true); // color planes
    view.setUint16(entryOffset + 6, 32, true); // bits per pixel
    view.setUint32(entryOffset + 8, frame.bytes.byteLength, true);
    view.setUint32(entryOffset + 12, offset, true);

    output.set(frame.bytes, offset);
    offset += frame.bytes.byteLength;
  });

  return output;
}

export function buildWebManifest(appName = "My Website"): string {
  return JSON.stringify(
    {
      name: appName,
      short_name: appName,
      icons: [
        { src: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
      ],
      theme_color: "#0f766e",
      background_color: "#ffffff",
      display: "standalone",
    },
    null,
    2,
  );
}

export function buildFaviconHtmlSnippet(): string {
  return [
    '<link rel="icon" href="/favicon.ico" sizes="any">',
    '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
    '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">',
    '<link rel="manifest" href="/site.webmanifest">',
  ].join("\n");
}

/**
 * 构建包含全部 PNG 尺寸、合规 favicon.ico、site.webmanifest 与 HTML 片段的 ZIP 包。
 * HTML 片段和 manifest 引用的每个文件都保证存在。
 */
export async function buildFaviconZipBytes(entries: FaviconPackEntry[], appName = "My Website"): Promise<Uint8Array> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();

  for (const entry of entries) {
    zip.file(entry.filename, entry.bytes);
  }

  const icoFrames = entries
    .filter((entry) => (ICO_FRAME_SIZES as readonly number[]).includes(entry.size))
    .map((entry) => ({ size: entry.size, bytes: entry.bytes }));
  const fallbackFrame = entries[0];
  const icoBytes = buildIcoContainer(
    icoFrames.length > 0 ? icoFrames : [{ size: Math.min(256, fallbackFrame.size), bytes: fallbackFrame.bytes }],
  );

  zip.file("favicon.ico", icoBytes);
  zip.file("site.webmanifest", buildWebManifest(appName));
  zip.file("head-snippet.html", `${buildFaviconHtmlSnippet()}\n`);

  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE", compressionOptions: { level: 6 } });
}

export async function buildGridZipBytes(tiles: Array<{ filename: string; bytes: Uint8Array }>): Promise<Uint8Array> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const tile of tiles) {
    zip.file(tile.filename, tile.bytes);
  }
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE", compressionOptions: { level: 6 } });
}
