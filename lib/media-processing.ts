export type AudioToolSlug =
  | "audio-convert"
  | "audio-trim"
  | "audio-merge"
  | "audio-compress"
  | "audio-volume"
  | "audio-speed"
  | "audio-extract";

export type VideoToolSlug =
  | "video-convert"
  | "video-to-gif"
  | "gif-to-video"
  | "video-extract-audio"
  | "video-trim"
  | "video-compress"
  | "video-resize"
  | "video-rotate"
  | "video-speed"
  | "video-reverse"
  | "video-mute"
  | "video-volume"
  | "video-watermark"
  | "video-subtitles";

export type MediaToolSlug = AudioToolSlug | VideoToolSlug;
export type AudioOutputFormat = "mp3" | "wav" | "ogg" | "flac" | "aac" | "m4a" | "opus" | "webm";
export type VideoOutputFormat = "mp4" | "webm" | "mkv" | "mov" | "avi";
export type MediaRotation = "90" | "180" | "270" | "flip-h" | "flip-v";

export interface MediaCommandOptions {
  audioFormat?: AudioOutputFormat;
  videoFormat?: VideoOutputFormat;
  startTime?: string;
  endTime?: string;
  bitrate?: string;
  volume?: number;
  speed?: number;
  crf?: number;
  downscale?: boolean;
  width?: number;
  height?: number;
  rotation?: MediaRotation;
  fps?: number;
  gifWidth?: number;
  highQualityPalette?: boolean;
  watermarkText?: string;
  outputName?: string;
}

export interface MediaCommandPlan {
  args: string[];
  outputName: string;
  outputMime: string;
  outputExtension: string;
}

const AUDIO_TOOL_SLUGS = new Set<AudioToolSlug>([
  "audio-convert",
  "audio-trim",
  "audio-merge",
  "audio-compress",
  "audio-volume",
  "audio-speed",
  "audio-extract",
]);

const VIDEO_TOOL_SLUGS = new Set<VideoToolSlug>([
  "video-convert",
  "video-to-gif",
  "gif-to-video",
  "video-extract-audio",
  "video-trim",
  "video-compress",
  "video-resize",
  "video-rotate",
  "video-speed",
  "video-reverse",
  "video-mute",
  "video-volume",
  "video-watermark",
  "video-subtitles",
]);

const AUDIO_MIME: Record<AudioOutputFormat, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  flac: "audio/flac",
  aac: "audio/aac",
  m4a: "audio/mp4",
  opus: "audio/opus",
  webm: "audio/webm",
};

const VIDEO_MIME: Record<VideoOutputFormat | "gif", string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mkv: "video/x-matroska",
  mov: "video/quicktime",
  avi: "video/x-msvideo",
  gif: "image/gif",
};

/**
 * 解析秒数或 HH:MM:SS / MM:SS 格式的媒体时间戳，无效时返回 null。
 */
export function parseMediaTimeSeconds(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
  }
  const parts = trimmed.split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  if (parts.some((part) => !/^\d+(\.\d+)?$/.test(part))) return null;
  const nums = parts.map(Number);
  if (parts.length === 2) {
    const [minutes, seconds] = nums;
    if (seconds >= 60) return null;
    return minutes * 60 + seconds;
  }
  const [hours, minutes, seconds] = nums;
  if (minutes >= 60 || seconds >= 60) return null;
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * 将秒数格式化为 FFmpeg 可接受的 HH:MM:SS.d 时间戳（整数秒时省略小数）。
 */
export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00:00";
  const roundedTenths = Math.round(seconds * 10) / 10;
  const whole = Math.floor(roundedTenths);
  const tenths = Math.round((roundedTenths - whole) * 10);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const secs = whole % 60;
  const base = [hours, minutes, secs].map((value) => String(value).padStart(2, "0")).join(":");
  return tenths > 0 ? `${base}.${tenths}` : base;
}

export function validateMediaTimeRange(startTime?: string, endTime?: string): {
  valid: boolean;
  startSeconds?: number;
  endSeconds?: number;
  error?: string;
} {
  const rawStart = (startTime || "").trim();
  const rawEnd = (endTime || "").trim();
  const startSeconds = rawStart ? parseMediaTimeSeconds(rawStart) : undefined;
  const endSeconds = rawEnd ? parseMediaTimeSeconds(rawEnd) : undefined;

  if (rawStart && startSeconds === null) {
    return { valid: false, error: "Invalid start time. Use seconds or HH:MM:SS." };
  }
  if (rawEnd && endSeconds === null) {
    return { valid: false, error: "Invalid end time. Use seconds or HH:MM:SS." };
  }
  if (startSeconds !== undefined && startSeconds !== null && endSeconds !== undefined && endSeconds !== null && endSeconds <= startSeconds) {
    return { valid: false, error: "End time must be greater than start time." };
  }
  return {
    valid: true,
    startSeconds: startSeconds ?? undefined,
    endSeconds: endSeconds ?? undefined,
  };
}

export function isMigratedAudioTool(slug: string): slug is AudioToolSlug {
  return AUDIO_TOOL_SLUGS.has(slug as AudioToolSlug);
}

export function isMigratedVideoTool(slug: string): slug is VideoToolSlug {
  return VIDEO_TOOL_SLUGS.has(slug as VideoToolSlug);
}

export function isMigratedMediaTool(slug: string): slug is MediaToolSlug {
  return isMigratedAudioTool(slug) || isMigratedVideoTool(slug);
}

export function audioCodecArgs(format: AudioOutputFormat, bitrate = "192k"): string[] {
  if (format === "wav") return ["-vn", "-c:a", "pcm_s16le"];
  if (format === "flac") return ["-vn", "-c:a", "flac"];
  if (format === "ogg") return ["-vn", "-c:a", "libvorbis", "-q:a", "5"];
  if (format === "opus") return ["-vn", "-c:a", "libopus", "-b:a", bitrate];
  if (format === "webm") return ["-vn", "-c:a", "libopus", "-b:a", bitrate];
  if (format === "aac" || format === "m4a") return ["-vn", "-c:a", "aac", "-b:a", bitrate];
  return ["-vn", "-c:a", "libmp3lame", "-b:a", bitrate];
}

export function videoCodecArgs(format: VideoOutputFormat): string[] {
  if (format === "webm") return ["-c:v", "libvpx-vp9", "-c:a", "libopus", "-b:a", "128k"];
  if (format === "avi") return ["-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac"];
  if (format === "mkv") return ["-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac"];
  if (format === "mov") return ["-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-movflags", "+faststart"];
  return ["-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart"];
}

export function atempoFilter(speed: number): string {
  if (!Number.isFinite(speed) || speed <= 0) throw new Error("Speed must be greater than zero.");
  const filters: number[] = [];
  let remaining = speed;
  while (remaining > 2) {
    filters.push(2);
    remaining /= 2;
  }
  while (remaining < 0.5) {
    filters.push(0.5);
    remaining /= 0.5;
  }
  filters.push(Number(remaining.toFixed(3)));
  return filters.map((value) => `atempo=${value}`).join(",");
}

function requireInputs(inputNames: string[], minCount: number, label: string): void {
  if (inputNames.length < minCount) throw new Error(`${label} requires at least ${minCount} input file${minCount === 1 ? "" : "s"}.`);
}

function planAudioOutput(format: AudioOutputFormat, outputName?: string): Pick<MediaCommandPlan, "outputName" | "outputMime" | "outputExtension"> {
  return {
    outputName: outputName || `output.${format}`,
    outputMime: AUDIO_MIME[format],
    outputExtension: format,
  };
}

function planVideoOutput(format: VideoOutputFormat, outputName?: string): Pick<MediaCommandPlan, "outputName" | "outputMime" | "outputExtension"> {
  return {
    outputName: outputName || `output.${format}`,
    outputMime: VIDEO_MIME[format],
    outputExtension: format,
  };
}

function escapeDrawText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\\'").replace(/\[/g, "\\[").replace(/\]/g, "\\]");
}

export function buildMediaCommand(slug: MediaToolSlug, inputNames: string[], options: MediaCommandOptions = {}): MediaCommandPlan {
  if (slug === "audio-merge") {
    requireInputs(inputNames, 2, "Audio merge");
    const format = options.audioFormat || "mp3";
    const output = planAudioOutput(format, options.outputName);
    const concatInputs = inputNames.map((_, index) => `[${index}:a]`).join("");
    return {
      ...output,
      args: [
        ...inputNames.flatMap((name) => ["-i", name]),
        "-filter_complex",
        `${concatInputs}concat=n=${inputNames.length}:v=0:a=1[outa]`,
        "-map",
        "[outa]",
        ...audioCodecArgs(format, options.bitrate || "192k"),
        output.outputName,
      ],
    };
  }

  requireInputs(inputNames, 1, slug);
  const inputName = inputNames[0];

  if (slug === "audio-convert" || slug === "audio-extract" || slug === "video-extract-audio") {
    const format = options.audioFormat || "mp3";
    const output = planAudioOutput(format, options.outputName);
    return { ...output, args: ["-i", inputName, ...audioCodecArgs(format, options.bitrate || "192k"), output.outputName] };
  }

  if (slug === "audio-trim") {
    const format = options.audioFormat || "mp3";
    const output = planAudioOutput(format, options.outputName);
    return { ...output, args: ["-ss", options.startTime || "0", "-to", options.endTime || "30", "-i", inputName, ...audioCodecArgs(format, options.bitrate || "192k"), output.outputName] };
  }

  if (slug === "audio-compress") {
    const output = planAudioOutput("mp3", options.outputName);
    return { ...output, args: ["-i", inputName, ...audioCodecArgs("mp3", options.bitrate || "96k"), output.outputName] };
  }

  if (slug === "audio-volume") {
    const output = planAudioOutput("mp3", options.outputName);
    return { ...output, args: ["-i", inputName, "-filter:a", `volume=${options.volume ?? 1.5}`, ...audioCodecArgs("mp3", options.bitrate || "192k"), output.outputName] };
  }

  if (slug === "audio-speed") {
    const output = planAudioOutput("mp3", options.outputName);
    return { ...output, args: ["-i", inputName, "-filter:a", atempoFilter(options.speed || 1.25), ...audioCodecArgs("mp3", options.bitrate || "192k"), output.outputName] };
  }

  if (slug === "video-convert") {
    const format = options.videoFormat || "mp4";
    const output = planVideoOutput(format, options.outputName);
    return { ...output, args: ["-i", inputName, ...videoCodecArgs(format), output.outputName] };
  }

  if (slug === "video-to-gif") {
    const range = validateMediaTimeRange(options.startTime, options.endTime);
    if (!range.valid) throw new Error(range.error || "Invalid time range.");
    const outputName = options.outputName || "output.gif";
    const seekArgs: string[] = [];
    const rawStart = (options.startTime || "").trim();
    const rawEnd = (options.endTime || "").trim();
    // -ss / -to 放在 -i 之前做快速定位裁剪，仅在用户填写时添加参数。
    if (rawStart) seekArgs.push("-ss", rawStart);
    if (rawEnd) seekArgs.push("-to", rawEnd);
    const baseFilter = `fps=${options.fps || 10},scale=${options.gifWidth || 360}:-1:flags=lanczos`;
    // 开启高质量调色板时使用单命令双遍 filter graph（palettegen + paletteuse），避免额外临时文件管理。
    const videoFilter = options.highQualityPalette
      ? `${baseFilter},split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`
      : baseFilter;
    return {
      outputName,
      outputMime: VIDEO_MIME.gif,
      outputExtension: "gif",
      args: [...seekArgs, "-i", inputName, "-vf", videoFilter, "-loop", "0", outputName],
    };
  }

  if (slug === "gif-to-video") {
    const output = planVideoOutput("mp4", options.outputName);
    return { ...output, args: ["-i", inputName, "-movflags", "+faststart", "-pix_fmt", "yuv420p", "-c:v", "libx264", output.outputName] };
  }

  if (slug === "video-trim") {
    const output = planVideoOutput("mp4", options.outputName);
    return { ...output, args: ["-ss", options.startTime || "00:00:00", "-to", options.endTime || "00:00:10", "-i", inputName, "-c", "copy", "-avoid_negative_ts", "make_zero", output.outputName] };
  }

  if (slug === "video-compress") {
    const output = planVideoOutput("mp4", options.outputName);
    const vf = options.downscale === false ? [] : ["-vf", "scale='min(720,iw)':-2"];
    return {
      ...output,
      args: [
        "-i",
        inputName,
        ...vf,
        "-c:v",
        "libx264",
        "-crf",
        String(options.crf ?? 30),
        "-preset",
        "fast",
        "-maxrate",
        "2M",
        "-bufsize",
        "4M",
        "-c:a",
        "aac",
        "-b:a",
        "96k",
        "-movflags",
        "+faststart",
        output.outputName,
      ],
    };
  }

  if (slug === "video-resize") {
    const output = planVideoOutput("mp4", options.outputName);
    return { ...output, args: ["-i", inputName, "-vf", `scale=${options.width || 1280}:${options.height || -2}`, "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "copy", output.outputName] };
  }

  if (slug === "video-rotate") {
    const output = planVideoOutput("mp4", options.outputName);
    const filters: Record<MediaRotation, string> = {
      "90": "transpose=1",
      "180": "transpose=1,transpose=1",
      "270": "transpose=2",
      "flip-h": "hflip",
      "flip-v": "vflip",
    };
    return { ...output, args: ["-i", inputName, "-vf", filters[options.rotation || "90"], "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "copy", output.outputName] };
  }

  if (slug === "video-speed") {
    const output = planVideoOutput("mp4", options.outputName);
    const speed = options.speed || 1.25;
    return { ...output, args: ["-i", inputName, "-filter_complex", `[0:v]setpts=${Number((1 / speed).toFixed(4))}*PTS[v];[0:a]${atempoFilter(speed)}[a]`, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", output.outputName] };
  }

  if (slug === "video-reverse") {
    const output = planVideoOutput("mp4", options.outputName);
    return { ...output, args: ["-i", inputName, "-vf", "reverse", "-af", "areverse", "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", output.outputName] };
  }

  if (slug === "video-mute") {
    const output = planVideoOutput("mp4", options.outputName);
    return { ...output, args: ["-i", inputName, "-c:v", "copy", "-an", output.outputName] };
  }

  if (slug === "video-volume") {
    const output = planVideoOutput("mp4", options.outputName);
    return { ...output, args: ["-i", inputName, "-filter:a", `volume=${options.volume ?? 1.5}`, "-c:v", "copy", "-c:a", "aac", output.outputName] };
  }

  if (slug === "video-watermark") {
    const output = planVideoOutput("mp4", options.outputName);
    const text = escapeDrawText(options.watermarkText || "ToolConv");
    return { ...output, args: ["-i", inputName, "-vf", `drawtext=text='${text}':x=20:y=20:fontcolor=white:fontsize=32:box=1:boxcolor=black@0.4`, "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "copy", output.outputName] };
  }

  if (slug === "video-subtitles") {
    requireInputs(inputNames, 2, "Video subtitles");
    const output = planVideoOutput("mp4", options.outputName);
    return { ...output, args: ["-i", inputName, "-vf", `subtitles=${inputNames[1]}`, "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "copy", output.outputName] };
  }

  throw new Error(`Unsupported media tool: ${slug}`);
}
