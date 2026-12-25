"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import FileDropzone from "@/components/tools/FileDropzone";
import {
  buildMediaCommand,
  formatMediaTime,
  isMigratedAudioTool,
  validateMediaTimeRange,
  type AudioOutputFormat,
  type MediaRotation,
  type MediaToolSlug,
  type VideoOutputFormat,
} from "@/lib/media-processing";

interface MediaResult {
  blob: Blob;
  name: string;
  originalSize: number;
  resultSize: number;
  mime: string;
}

interface MediaWorkerInput {
  name: string;
  data: ArrayBuffer;
}

interface PendingRequest {
  resolve: (data?: Uint8Array) => void;
  reject: (reason: Error) => void;
}

type MediaWorkerMessage =
  | { type: "loaded"; id?: number }
  | { type: "progress"; percent: number }
  | { type: "done"; id: number; data: ArrayBuffer }
  | { type: "error"; id?: number; message: string }
  | { type: "log"; message: string };

const inputClass = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100";
const primaryButtonClass = "w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass = "rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60";
const compactButtonClass = "rounded border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700";
const activeCompactButtonClass = "rounded bg-teal-700 px-3 py-2 text-sm font-black text-white";
const audioFormats: AudioOutputFormat[] = ["mp3", "wav", "ogg", "flac", "aac", "m4a", "opus", "webm"];
const audioExtractionFormats: AudioOutputFormat[] = ["mp3", "wav", "ogg", "flac"];
const videoFormats: VideoOutputFormat[] = ["mp4", "webm", "mkv", "mov", "avi"];
const bitrates = ["320k", "192k", "128k", "96k", "64k"];
const rotations: MediaRotation[] = ["90", "180", "270", "flip-h", "flip-v"];
let mediaWorkerRequestId = 0;

function label(locale: Locale, en: string, zh: string): string {
  return locale === "zh" ? zh : en;
}

function formatFileSize(bytes: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", { maximumFractionDigits: 1 }).format(bytes / 1024 / 1024) + " MB";
}

function useMediaWorker() {
  const workerRef = useRef<Worker | null>(null);
  const pendingRef = useRef<Map<number, PendingRequest>>(new Map());
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const rejectAll = useCallback((reason: Error) => {
    pendingRef.current.forEach((request) => request.reject(reason));
    pendingRef.current.clear();
  }, []);

  const createWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    const worker = new Worker("/media-ffmpeg-worker.js");
    worker.onmessage = (event: MessageEvent<MediaWorkerMessage>) => {
      const message = event.data;
      if (message.type === "progress") {
        setProgress(message.percent);
        return;
      }

      if (message.type === "log") {
        console.warn("[ffmpeg]", message.message);
        return;
      }

      const request = typeof message.id === "number" ? pendingRef.current.get(message.id) : undefined;
      if (message.type === "loaded") {
        setLoaded(true);
        setLoading(false);
        if (request && typeof message.id === "number") {
          pendingRef.current.delete(message.id);
          request.resolve();
        }
        return;
      }

      if (message.type === "done") {
        setProgress(100);
        if (request) {
          pendingRef.current.delete(message.id);
          request.resolve(new Uint8Array(message.data));
        }
        return;
      }

      if (message.type === "error") {
        const reason = new Error(message.message || "FFmpeg worker failed.");
        setError(reason.message);
        setLoading(false);
        if (request && typeof message.id === "number") {
          pendingRef.current.delete(message.id);
          request.reject(reason);
        }
      }
    };
    worker.onerror = (event) => {
      const reason = new Error(event.message || "FFmpeg worker crashed.");
      setError(reason.message);
      setLoaded(false);
      setLoading(false);
      setProgress(0);
      rejectAll(reason);
      worker.terminate();
      workerRef.current = null;
    };
    workerRef.current = worker;
    return worker;
  }, [rejectAll]);

  const load = useCallback(async () => {
    if (loaded) return;
    const worker = createWorker();
    setLoading(true);
    setError("");
    const id = mediaWorkerRequestId += 1;
    await new Promise<void>((resolve, reject) => {
      pendingRef.current.set(id, { resolve: () => resolve(), reject });
      worker.postMessage({ type: "load", id });
    });
  }, [createWorker, loaded]);

  const runCommand = useCallback(async (inputs: MediaWorkerInput[], args: string[], outputName: string) => {
    const worker = createWorker();
    const id = mediaWorkerRequestId += 1;
    setProgress(1);
    return await new Promise<Uint8Array>((resolve, reject) => {
      pendingRef.current.set(id, { resolve: (data) => resolve(data || new Uint8Array()), reject });
      worker.postMessage(
        { type: "run", id, inputs, args, outputName },
        inputs.map((input) => input.data),
      );
    });
  }, [createWorker]);

  const cancel = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    rejectAll(new Error("Media processing cancelled."));
    setLoaded(false);
    setLoading(false);
    setProgress(0);
  }, [rejectAll]);

  return { loaded, loading, progress, error, load, runCommand, cancel };
}

function FilePicker({ accept, multiple, labelText, locale, maxSizeMB, onFiles }: { accept: string; multiple: boolean; labelText: string; locale: Locale; maxSizeMB?: number; onFiles: (files: File[]) => void }) {
  return <FileDropzone accept={accept} multiple={multiple} labelText={labelText} locale={locale} maxSizeMB={maxSizeMB} onFiles={onFiles} />;
}

function toolTitle(locale: Locale, slug: MediaToolSlug): string {
  const titles: Record<MediaToolSlug, [string, string]> = {
    "audio-convert": ["Audio Converter", "音频转换器"],
    "audio-trim": ["Audio Trimmer", "音频裁剪"],
    "audio-merge": ["Audio Merger", "音频合并"],
    "audio-compress": ["Audio Compressor", "音频压缩"],
    "audio-volume": ["Audio Volume Adjuster", "音量调节"],
    "audio-speed": ["Audio Speed Changer", "音频变速"],
    "audio-extract": ["Extract Audio from Video", "从视频提取音频"],
    "video-convert": ["Video Converter", "视频转换器"],
    "video-to-gif": ["Video to GIF", "视频转 GIF"],
    "gif-to-video": ["GIF to Video", "GIF 转视频"],
    "video-extract-audio": ["Extract Audio from Video", "从视频提取音频"],
    "video-trim": ["Video Trimmer", "视频裁剪"],
    "video-compress": ["Video Compressor", "视频压缩"],
    "video-resize": ["Video Resizer", "视频调整尺寸"],
    "video-rotate": ["Video Rotator", "视频旋转"],
    "video-speed": ["Video Speed Changer", "视频变速"],
    "video-reverse": ["Reverse Video", "视频倒放"],
    "video-mute": ["Mute Video", "视频静音"],
    "video-volume": ["Video Volume Adjuster", "视频音量调节"],
    "video-watermark": ["Video Watermark", "视频水印"],
    "video-subtitles": ["Video Subtitles", "视频字幕"],
  };
  const [en, zh] = titles[slug];
  return label(locale, en, zh);
}

function toolIntro(locale: Locale, slug: MediaToolSlug): string {
  if (isMigratedAudioTool(slug)) {
    return label(locale, "Process audio locally with the browser FFmpeg engine. Files stay on this device and are not uploaded.", "使用浏览器内的 FFmpeg 引擎本地处理音频。文件留在当前设备，不会上传。");
  }
  return label(locale, "Process video locally with FFmpeg WASM. Large files can be slow, so short clips are recommended for browser-side work.", "使用 FFmpeg WASM 本地处理视频。大文件可能较慢，建议优先处理短视频片段。");
}

function acceptForTool(slug: MediaToolSlug): string {
  if (slug === "gif-to-video") return ".gif,image/gif";
  if (slug === "audio-extract" || slug === "video-extract-audio") return "video/*,.mp4,.webm,.mov,.avi,.mkv,.flv,.wmv";
  if (isMigratedAudioTool(slug)) return "audio/*,.mp3,.wav,.ogg,.flac,.aac,.m4a,.opus,.webm";
  return "video/*,.mp4,.webm,.mov,.avi,.mkv,.flv,.wmv,.3gp";
}

function canUseMultiple(slug: MediaToolSlug): boolean {
  return slug === "audio-merge" || slug === "audio-convert" || slug === "video-convert";
}

function extensionFromName(name: string): string {
  return name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
}

function fsInputName(file: File, index: number): string {
  return `input_${Date.now()}_${index}.${extensionFromName(file.name)}`;
}

function baseName(name: string): string {
  return name.replace(/\.[^.]+$/i, "") || "media";
}

function resultName(slug: MediaToolSlug, source: string, extension: string): string {
  const suffix: Partial<Record<MediaToolSlug, string>> = {
    "audio-trim": "trimmed",
    "audio-merge": "merged",
    "audio-compress": "compressed",
    "audio-volume": "volume",
    "audio-speed": "speed",
    "audio-extract": "audio",
    "video-to-gif": "gif",
    "gif-to-video": "video",
    "video-extract-audio": "audio",
    "video-trim": "trimmed",
    "video-compress": "compressed",
    "video-resize": "resized",
    "video-rotate": "rotated",
    "video-speed": "speed",
    "video-reverse": "reversed",
    "video-mute": "muted",
    "video-volume": "volume",
    "video-watermark": "watermarked",
    "video-subtitles": "subtitled",
  };
  if (slug === "audio-merge") return `merged-audio.${extension}`;
  return `${baseName(source)}_${suffix[slug] || "converted"}.${extension}`;
}

function downloadResult(result: MediaResult): void {
  const url = URL.createObjectURL(result.blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = result.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function MediaResultItem({ result, locale }: { result: MediaResult; locale: Locale }) {
  const [previewUrl, setPreviewUrl] = useState("");

  // 统一在 effect 中创建并回收 ObjectURL，避免重渲染造成内存泄漏。
  useEffect(() => {
    const url = URL.createObjectURL(result.blob);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [result.blob]);

  return (
    <div className="rounded border border-emerald-200 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-slate-950">{result.name}</p>
          <p className="mt-1 text-xs text-slate-500">
            {formatFileSize(result.originalSize, locale)} {label(locale, "to", "到")} {formatFileSize(result.resultSize, locale)}
          </p>
        </div>
        <button type="button" onClick={() => downloadResult(result)} className="rounded bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800">
          {label(locale, "Download", "下载")}
        </button>
      </div>
      {previewUrl && result.mime.startsWith("audio/") ? <audio controls src={previewUrl} className="mt-3 w-full" /> : null}
      {previewUrl && result.mime.startsWith("video/") ? <video controls src={previewUrl} className="mt-3 max-h-80 w-full rounded bg-slate-950" /> : null}
      {previewUrl && result.mime.startsWith("image/") ? (
        <img
          src={previewUrl}
          alt={result.name}
          className="mt-3 max-h-80 w-full rounded border border-slate-200 bg-slate-950 object-contain"
        />
      ) : null}
    </div>
  );
}

function ResultPanel({ results, locale }: { results: MediaResult[]; locale: Locale }) {
  if (!results.length) {
    return (
      <p className="rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
        {label(locale, "Run the tool to see generated downloads.", "运行工具后即可下载生成结果。")}
      </p>
    );
  }
  return (
    <div className="rounded border border-emerald-200 bg-emerald-50 p-4">
      <p className="text-sm font-black text-emerald-900">
        {label(locale, `${results.length} result${results.length === 1 ? "" : "s"} ready.`, `已生成 ${results.length} 个结果。`)}
      </p>
      <div className="mt-3 space-y-2">
        {results.map((result) => (
          <MediaResultItem key={`${result.name}-${result.resultSize}`} result={result} locale={locale} />
        ))}
      </div>
    </div>
  );
}

export default function MediaToolWorkspace({ toolSlug, locale }: { toolSlug: MediaToolSlug; locale: Locale }) {
  const { loaded, loading, progress, error: loadError, load, runCommand, cancel } = useMediaWorker();
  const [files, setFiles] = useState<File[]>([]);
  const [subtitleFile, setSubtitleFile] = useState<File | null>(null);
  const [audioFormat, setAudioFormat] = useState<AudioOutputFormat>("mp3");
  const [videoFormat, setVideoFormat] = useState<VideoOutputFormat>("mp4");
  const [bitrate, setBitrate] = useState("192k");
  const [startTime, setStartTime] = useState(toolSlug === "video-to-gif" ? "" : toolSlug.startsWith("video") ? "00:00:00" : "0");
  const [endTime, setEndTime] = useState(toolSlug === "video-to-gif" ? "" : toolSlug.startsWith("video") ? "00:00:10" : "30");
  const [volume, setVolume] = useState(1.5);
  const [speed, setSpeed] = useState(1.25);
  const [crf, setCrf] = useState(30);
  const [downscale, setDownscale] = useState(true);
  const [width, setWidth] = useState(1280);
  const [height, setHeight] = useState(720);
  const [rotation, setRotation] = useState<MediaRotation>("90");
  const [fps, setFps] = useState(10);
  const [gifWidth, setGifWidth] = useState(360);
  const [highQualityPalette, setHighQualityPalette] = useState(false);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState("");
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [watermarkText, setWatermarkText] = useState("ToolConv");
  const [results, setResults] = useState<MediaResult[]>([]);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const inputVideoFile = toolSlug === "video-to-gif" ? files[0] ?? null : null;

  // 输入视频预览单独使用受控 useEffect 创建与回收 ObjectURL，防止切换文件或卸载时泄漏。
  useEffect(() => {
    if (!inputVideoFile) {
      setVideoPreviewUrl("");
      setVideoDuration(null);
      return;
    }
    const url = URL.createObjectURL(inputVideoFile);
    setVideoPreviewUrl(url);
    setVideoDuration(null);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [inputVideoFile]);

  const chooseFiles = useCallback((selected: File[]) => {
    if (!selected.length) return;
    setFiles(canUseMultiple(toolSlug) ? selected : [selected[0]]);
    setResults([]);
    setError("");
  }, [toolSlug]);

  const cancelProcessing = useCallback(() => {
    cancel();
    setIsProcessing(false);
    setError(label(locale, "Processing cancelled.", "已取消处理。"));
  }, [cancel, locale]);

  const run = useCallback(async () => {
    if (!files.length) return;
    if (toolSlug === "video-subtitles" && !subtitleFile) {
      setError(label(locale, "Choose an SRT subtitle file.", "请选择 SRT 字幕文件。"));
      return;
    }
    if (["audio-trim", "video-trim", "video-to-gif"].includes(toolSlug)) {
      const rangeCheck = validateMediaTimeRange(startTime, endTime);
      if (!rangeCheck.valid) {
        setError(
          rangeCheck.error?.includes("greater than")
            ? label(locale, "End time must be greater than start time.", "结束时间必须大于开始时间。")
            : label(locale, rangeCheck.error || "Invalid time range.", "时间格式无效，请使用秒数或 HH:MM:SS。"),
        );
        return;
      }
    }
    setIsProcessing(true);
    setError("");
    setResults([]);
    try {
      if (!loaded) await load();
      const nextResults: MediaResult[] = [];
      const sharedOptions = { audioFormat, videoFormat, startTime, endTime, bitrate, volume, speed, crf, downscale, width, height, rotation, fps, gifWidth, highQualityPalette, watermarkText };

      if (toolSlug === "audio-merge") {
        const inputNames = files.map(fsInputName);
        const inputs = await Promise.all(files.map(async (file, index) => ({ name: inputNames[index], data: await file.arrayBuffer() })));
        const plan = buildMediaCommand(toolSlug, inputNames, { ...sharedOptions, outputName: `merged_${Date.now()}.${audioFormat}` });
        const data = await runCommand(inputs, plan.args, plan.outputName);
        const blob = new Blob([data as unknown as BlobPart], { type: plan.outputMime });
        nextResults.push({ blob, name: resultName(toolSlug, files[0].name, plan.outputExtension), originalSize: files.reduce((sum, file) => sum + file.size, 0), resultSize: blob.size, mime: plan.outputMime });
      } else {
        for (const [index, file] of files.entries()) {
          const inputName = fsInputName(file, index);
          const inputNames = [inputName];
          const inputs: MediaWorkerInput[] = [{ name: inputName, data: await file.arrayBuffer() }];
          if (toolSlug === "video-subtitles" && subtitleFile) {
            const subtitleName = `subtitle_${Date.now()}_${index}.srt`;
            inputs.push({ name: subtitleName, data: await subtitleFile.arrayBuffer() });
            inputNames.push(subtitleName);
          }
          const outputExtension = toolSlug === "video-to-gif" ? "gif" : toolSlug === "video-extract-audio" || toolSlug === "audio-extract" ? audioFormat : isMigratedAudioTool(toolSlug) ? audioFormat : videoFormat;
          const plan = buildMediaCommand(toolSlug, inputNames, { ...sharedOptions, outputName: `output_${Date.now()}_${index}.${outputExtension}` });
          const data = await runCommand(inputs, plan.args, plan.outputName);
          const blob = new Blob([data as unknown as BlobPart], { type: plan.outputMime });
          nextResults.push({ blob, name: resultName(toolSlug, file.name, plan.outputExtension), originalSize: file.size, resultSize: blob.size, mime: plan.outputMime });
        }
      }
      setResults(nextResults);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "";
      setError(message === "Media processing cancelled." ? label(locale, "Processing cancelled.", "已取消处理。") : message || label(locale, "Media processing failed.", "媒体处理失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [audioFormat, bitrate, crf, downscale, endTime, files, fps, gifWidth, height, highQualityPalette, load, loaded, locale, rotation, runCommand, speed, startTime, subtitleFile, toolSlug, videoFormat, volume, watermarkText, width]);

  const showAudioFormat = ["audio-convert", "audio-trim", "audio-extract", "video-extract-audio"].includes(toolSlug);
  const showVideoFormat = toolSlug === "video-convert";
  const showTimeRange = ["audio-trim", "video-trim", "video-to-gif"].includes(toolSlug);
  const showBitrate = ["audio-convert", "audio-compress", "audio-volume", "audio-speed", "audio-extract", "video-extract-audio"].includes(toolSlug);
  const showVolume = ["audio-volume", "video-volume"].includes(toolSlug);
  const showSpeed = ["audio-speed", "video-speed"].includes(toolSlug);

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="border-b border-slate-200 pb-4">
        <p className="text-sm font-bold uppercase tracking-wide text-teal-700">{label(locale, "Runs in your browser", "浏览器本地运行")}</p>
        <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{toolTitle(locale, toolSlug)}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{toolIntro(locale, toolSlug)}</p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <FilePicker accept={acceptForTool(toolSlug)} multiple={canUseMultiple(toolSlug)} locale={locale} maxSizeMB={200} labelText={label(locale, "Choose media files", "选择媒体文件")} onFiles={chooseFiles} />
          {toolSlug === "video-subtitles" ? (
            <FilePicker accept=".srt,text/plain" multiple={false} locale={locale} maxSizeMB={10} labelText={label(locale, "Choose SRT subtitle file", "选择 SRT 字幕文件")} onFiles={(items) => setSubtitleFile(items[0] || null)} />
          ) : null}

          {files.length ? (
            <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
              {files.map((file, index) => (
                <div key={`${file.name}-${index}`} className="grid gap-3 px-3 py-3 text-sm md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                  <div className="min-w-0">
                    <p className="truncate font-black text-slate-950">{file.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{formatFileSize(file.size, locale)}</p>
                  </div>
                  <button type="button" onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} className={secondaryButtonClass}>
                    {label(locale, "Remove", "移除")}
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {subtitleFile ? (
            <p className="rounded border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
              {label(locale, "Subtitle:", "字幕：")} {subtitleFile.name}
            </p>
          ) : null}

          {showAudioFormat ? (
            <div>
              <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Output audio format", "输出音频格式")}</p>
              <div className="grid gap-2 sm:grid-cols-4">
                {(toolSlug === "audio-extract" || toolSlug === "video-extract-audio" ? audioExtractionFormats : audioFormats).map((item) => (
                  <button key={item} type="button" onClick={() => setAudioFormat(item)} className={audioFormat === item ? activeCompactButtonClass : compactButtonClass}>
                    {item.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {showVideoFormat ? (
            <div>
              <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Output video format", "输出视频格式")}</p>
              <div className="grid gap-2 sm:grid-cols-5">
                {videoFormats.map((item) => (
                  <button key={item} type="button" onClick={() => setVideoFormat(item)} className={videoFormat === item ? activeCompactButtonClass : compactButtonClass}>
                    {item.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {toolSlug === "video-to-gif" && videoPreviewUrl ? (
            <div className="space-y-2 rounded border border-slate-200 bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-700">
                  {label(locale, "Input video preview", "输入视频预览")}
                  {typeof videoDuration === "number" && Number.isFinite(videoDuration)
                    ? ` · ${formatMediaTime(videoDuration)}`
                    : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const current = videoRef.current?.currentTime ?? 0;
                      setStartTime(formatMediaTime(current));
                    }}
                    className="rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-teal-400 hover:text-teal-700"
                  >
                    {label(locale, "Set as start time", "设为开始时间")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const current = videoRef.current?.currentTime ?? 0;
                      setEndTime(formatMediaTime(current));
                    }}
                    className="rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-teal-400 hover:text-teal-700"
                  >
                    {label(locale, "Set as end time", "设为结束时间")}
                  </button>
                </div>
              </div>
              <video
                ref={videoRef}
                controls
                src={videoPreviewUrl}
                onLoadedMetadata={(event) => {
                  const duration = event.currentTarget.duration;
                  if (Number.isFinite(duration)) setVideoDuration(duration);
                }}
                className="max-h-72 w-full rounded bg-slate-950"
              />
            </div>
          ) : null}

          {showTimeRange ? (
            <div className="space-y-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-2 block text-sm font-bold text-slate-700">
                    {toolSlug === "video-to-gif" ? label(locale, "Start time (optional)", "开始时间（可选）") : label(locale, "Start time", "开始时间")}
                  </span>
                  <input className={inputClass} value={startTime} onChange={(event) => setStartTime(event.target.value)} placeholder={toolSlug === "audio-trim" ? "0" : "00:00:00"} />
                </label>
                <label>
                  <span className="mb-2 block text-sm font-bold text-slate-700">
                    {toolSlug === "video-to-gif" ? label(locale, "End time (optional)", "结束时间（可选）") : label(locale, "End time", "结束时间")}
                  </span>
                  <input className={inputClass} value={endTime} onChange={(event) => setEndTime(event.target.value)} placeholder={toolSlug === "audio-trim" ? "30" : toolSlug === "video-to-gif" ? "00:00:05" : "00:00:10"} />
                </label>
              </div>
              {toolSlug === "video-to-gif" ? (
                <p className="text-xs leading-5 text-slate-500">
                  {label(locale, "Leave blank to convert the full clip, or set Start/End (e.g. 00:00:02 to 00:00:07) for a faster, smaller GIF.", "留空将转换完整视频；填入起止时间（如 00:00:02 到 00:00:07）可更快生成更小 GIF。")}
                </p>
              ) : null}
            </div>
          ) : null}

          {showBitrate ? (
            <div>
              <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Audio bitrate", "音频码率")}</p>
              <div className="grid gap-2 sm:grid-cols-5">
                {bitrates.map((item) => (
                  <button key={item} type="button" onClick={() => setBitrate(item)} className={bitrate === item ? activeCompactButtonClass : compactButtonClass}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {showVolume ? (
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Volume multiplier", "音量倍数")} · {volume.toFixed(1)}x</span>
              <input type="range" min={0} max={3} step={0.1} value={volume} onChange={(event) => setVolume(Number(event.target.value))} className="w-full accent-teal-600" />
            </label>
          ) : null}

          {showSpeed ? (
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Speed", "速度")} · {speed.toFixed(2)}x</span>
              <input type="range" min={0.5} max={2} step={0.05} value={speed} onChange={(event) => setSpeed(Number(event.target.value))} className="w-full accent-teal-600" />
            </label>
          ) : null}

          {toolSlug === "video-compress" ? (
            <div className="space-y-3">
              <label>
                <span className="mb-2 block text-sm font-bold text-slate-700">CRF · {crf}</span>
                <input type="range" min={20} max={45} value={crf} onChange={(event) => setCrf(Number(event.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
                <input type="checkbox" checked={downscale} onChange={(event) => setDownscale(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
                <span>{label(locale, "Downscale wide videos to 720px for smaller output", "将宽视频降到 720px 以减小输出体积")}</span>
              </label>
            </div>
          ) : null}

          {toolSlug === "video-resize" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Width", "宽度")}</span>
                <input type="number" min={16} className={inputClass} value={width} onChange={(event) => setWidth(Number(event.target.value) || 1280)} />
              </label>
              <label>
                <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Height", "高度")}</span>
                <input type="number" min={16} className={inputClass} value={height} onChange={(event) => setHeight(Number(event.target.value) || 720)} />
              </label>
            </div>
          ) : null}

          {toolSlug === "video-rotate" ? (
            <div>
              <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Rotation", "旋转")}</p>
              <div className="grid gap-2 sm:grid-cols-5">
                {rotations.map((item) => (
                  <button key={item} type="button" onClick={() => setRotation(item)} className={rotation === item ? activeCompactButtonClass : compactButtonClass}>
                    {item === "flip-h" ? label(locale, "Flip H", "水平翻转") : item === "flip-v" ? label(locale, "Flip V", "垂直翻转") : `${item}°`}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {toolSlug === "video-to-gif" ? (
            <div className="space-y-3">
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-2 block text-sm font-bold text-slate-700">FPS · {fps}</span>
                  <input type="range" min={5} max={30} value={fps} onChange={(event) => setFps(Number(event.target.value))} className="w-full accent-teal-600" />
                </label>
                <label>
                  <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "GIF width", "GIF 宽度")}</span>
                  <input type="number" min={120} className={inputClass} value={gifWidth} onChange={(event) => setGifWidth(Number(event.target.value) || 360)} />
                </label>
              </div>
              <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={highQualityPalette}
                  onChange={(event) => setHighQualityPalette(event.target.checked)}
                  className="mt-1 h-4 w-4 accent-teal-600"
                />
                <span>
                  <span className="block font-bold text-slate-900">
                    {label(locale, "High-quality palette (palettegen + paletteuse)", "高质量调色板（palettegen + paletteuse）")}
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                    {label(
                      locale,
                      "Significantly reduces color banding on gradients and video clips. Two-pass encoding takes roughly 2x longer than standard mode.",
                      "显著减少渐变与视频画面的色带和颗粒感；双遍调色板编码耗时约为标准单遍模式的 2 倍，可随时点击取消。",
                    )}
                  </span>
                </span>
              </label>
            </div>
          ) : null}

          {toolSlug === "video-watermark" ? (
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Watermark text", "水印文字")}</span>
              <input className={inputClass} value={watermarkText} onChange={(event) => setWatermarkText(event.target.value)} />
            </label>
          ) : null}

          {(loading || isProcessing) ? (
            <div className="rounded border border-teal-200 bg-teal-50 p-3">
              <p className="text-sm font-bold text-teal-800">{loading ? label(locale, "Loading FFmpeg engine...", "正在加载 FFmpeg 引擎...") : label(locale, "Processing media...", "正在处理媒体...")}</p>
              <div className="mt-2 h-2 rounded bg-teal-100">
                <div className="h-2 rounded bg-teal-600 transition-all" style={{ width: `${Math.max(5, Math.min(100, progress))}%` }} />
              </div>
              <button type="button" onClick={cancelProcessing} className="mt-3 rounded border border-teal-300 bg-white px-4 py-2 text-sm font-bold text-teal-800 hover:bg-teal-100">
                {label(locale, "Cancel processing", "取消处理")}
              </button>
            </div>
          ) : null}

          <p className="text-xs leading-5 text-slate-500">
            {label(locale, "Recommended browser-side limit: short clips or files under 200 MB. Large files can exhaust memory on mobile devices.", "浏览器端建议处理短片段或 200 MB 以下文件。移动设备处理大文件可能内存不足。")}
          </p>
          {loadError ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{loadError}</p> : null}
          {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
          <button type="button" disabled={!files.length || isProcessing || loading} onClick={() => void run()} className={primaryButtonClass}>
            {isProcessing ? label(locale, "Processing...", "处理中...") : label(locale, "Run tool", "运行工具")}
          </button>
        </div>
        <ResultPanel results={results} locale={locale} />
      </div>

      <p className="mt-4 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
        {label(locale, "Privacy: media files are processed in your browser with FFmpeg WASM and are not uploaded to ToolConv servers.", "隐私：媒体文件使用 FFmpeg WASM 在浏览器本地处理，不会上传到 ToolConv 服务器。")}
      </p>
    </section>
  );
}
