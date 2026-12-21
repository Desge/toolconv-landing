"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import type { IScannerControls } from "@zxing/browser";
import { classifyQrPayload } from "@/lib/qr-processing";
import { Field, ToolFrame, primaryButtonClass, secondaryButtonClass, tr } from "./qr-shared";

function ScannerTool({ locale }: { locale: Locale }) {
  const [result, setResult] = useState("");
  const [status, setStatus] = useState<"idle" | "reading" | "camera" | "error">("idle");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);

  const stopCamera = useCallback((nextMessage?: string) => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setStatus("idle");
    if (nextMessage) setMessage(nextMessage);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && controlsRef.current) stopCamera(tr(locale, "Camera stopped when the page was hidden.", "页面进入后台，摄像头已停止。"));
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      controlsRef.current?.stop();
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [locale, preview, stopCamera]);

  const decodeFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/") || file.size > 20 * 1024 * 1024) {
      setStatus("error");
      setMessage(tr(locale, "Choose an image under 20 MB.", "请选择小于 20 MB 的图片。"));
      return;
    }

    controlsRef.current?.stop();
    setStatus("reading");
    setMessage("");
    setResult("");
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    const url = URL.createObjectURL(file);
    setPreview(url);

    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const decoded = await new BrowserQRCodeReader().decodeFromImageUrl(url);
      setResult(decoded.getText());
      setStatus("idle");
    } catch {
      setStatus("error");
      setMessage(tr(locale, "No readable QR code was found in this image.", "图片中没有识别到可读取的二维码。"));
    }
  }, [locale, preview]);

  const startCamera = useCallback(async () => {
    if (!videoRef.current) return;
    controlsRef.current?.stop();
    setStatus("camera");
    setMessage(tr(locale, "Point the camera at a QR code.", "将摄像头对准二维码。"));
    setPreview("");
    setResult("");

    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const reader = new BrowserQRCodeReader();
      controlsRef.current = await reader.decodeFromVideoDevice(undefined, videoRef.current, (decoded) => {
        if (!decoded) return;
        setResult(decoded.getText());
        setMessage(tr(locale, "QR code decoded. Camera stopped.", "二维码已识别，摄像头已停止。"));
        setStatus("idle");
        controlsRef.current?.stop();
        controlsRef.current = null;
      });
    } catch (reason) {
      setStatus("error");
      setMessage(reason instanceof Error && reason.name === "NotAllowedError"
        ? tr(locale, "Camera permission was denied. You can still upload an image.", "摄像头权限被拒绝，你仍可上传图片。")
        : tr(locale, "The camera could not be started on this device.", "当前设备无法启动摄像头。"));
    }
  }, [locale]);

  const clear = useCallback(() => {
    stopCamera();
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPreview("");
    setResult("");
    setMessage("");
  }, [preview, stopCamera]);

  const kind = result ? classifyQrPayload(result) : null;
  let safeUrl = "";
  if (kind?.kind === "url") {
    try {
      const parsed = new URL(result);
      if (["http:", "https:"].includes(parsed.protocol)) safeUrl = parsed.toString();
    } catch {
      safeUrl = "";
    }
  }

  return (
    <ToolFrame
      title={tr(locale, "QR Code Scanner", "二维码扫描器")}
      intro={tr(locale, "Decode QR codes from images, pasted screenshots, drag-and-drop files, or camera.", "从图片、粘贴截图、拖放文件或摄像头本地解码二维码。")}
      locale={locale}
    >
      <section
        className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
        onPaste={(event) => {
          const file = Array.from(event.clipboardData.files).find((item) => item.type.startsWith("image/"));
          if (file) {
            event.preventDefault();
            void decodeFile(file);
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const file = Array.from(event.dataTransfer.files).find((item) => item.type.startsWith("image/"));
          if (file) void decodeFile(file);
        }}
      >
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <Field label={tr(locale, "QR image", "二维码图片")} htmlFor="scanner-file">
            <div className="rounded border border-dashed border-slate-300 bg-white p-4 text-center">
              <input id="scanner-file" type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) void decodeFile(file); }} className="w-full text-sm text-slate-700" />
              <p className="mt-2 text-xs leading-5 text-slate-500">{tr(locale, "PNG, JPEG, WebP, or pasted screenshot up to 20 MB.", "支持 20 MB 以内 PNG、JPEG、WebP 或粘贴截图。")}</p>
            </div>
          </Field>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryButtonClass} onClick={() => void startCamera()} disabled={status === "camera"}>
              {tr(locale, "Start camera", "启动摄像头")}
            </button>
            {status === "camera" && <button type="button" className={secondaryButtonClass} onClick={() => stopCamera(tr(locale, "Camera stopped.", "摄像头已停止。"))}>{tr(locale, "Stop", "停止")}</button>}
            <button type="button" className={secondaryButtonClass} onClick={clear}>{tr(locale, "Clear", "清空")}</button>
          </div>
          {message && (
            <p role={status === "error" ? "alert" : "status"} className={`rounded border px-3 py-2 text-sm font-semibold ${status === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-teal-200 bg-teal-50 text-teal-800"}`}>
              {message}
            </p>
          )}
        </div>

        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{tr(locale, "Scan result", "扫描结果")}</p>
          <div className="grid grid-cols-1 min-h-[260px] place-items-center overflow-hidden rounded border border-slate-200 bg-slate-50 p-4">
            {status === "camera" ? (
              <video ref={videoRef} muted playsInline className="max-h-[360px] w-full rounded bg-slate-950" />
            ) : preview ? (
              <img src={preview} alt={tr(locale, "Selected image preview", "所选图片预览")} className="max-h-[360px] max-w-full object-contain" />
            ) : (
              <p className="text-center text-sm text-slate-500">{tr(locale, "Your decoded result will appear here.", "解码结果会显示在这里。")}</p>
            )}
          </div>
          {status === "reading" && <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{tr(locale, "Reading image...", "正在读取图片...")}</p>}
          {result && (
            <div className="rounded border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase text-teal-700">{kind?.label}</span>
                <span className="text-xs font-bold text-emerald-700">{tr(locale, "Decoded", "已解码")}</span>
              </div>
              <pre className="max-h-[260px] overflow-auto whitespace-pre-wrap break-words rounded bg-white p-3 text-xs leading-5 text-slate-800">{result}</pre>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={secondaryButtonClass} onClick={() => void navigator.clipboard?.writeText(result)}>{tr(locale, "Copy", "复制")}</button>
                {safeUrl && <a className={primaryButtonClass} href={safeUrl} target="_blank" rel="noopener noreferrer">{tr(locale, "Open link", "打开链接")}</a>}
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                {tr(locale, "Links are never opened automatically. Review the destination before continuing.", "链接不会自动打开，请先检查目标地址再继续。")}
              </p>
            </div>
          )}
        </div>
      </section>
    </ToolFrame>
  );
}


export { ScannerTool };
