"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  applyCropDrag,
  type CropHandle,
  type CropRect,
  type LoadedImage,
} from "@/lib/image-processing";

const HANDLE_CURSORS: Record<CropHandle, string> = {
  move: "move",
  nw: "nwse-resize",
  se: "nwse-resize",
  ne: "nesw-resize",
  sw: "nesw-resize",
  n: "ns-resize",
  s: "ns-resize",
  e: "ew-resize",
  w: "ew-resize",
};

interface HandlePoint {
  handle: Exclude<CropHandle, "move">;
  x: number;
  y: number;
}

function getHandlePoints(rect: CropRect): HandlePoint[] {
  const midX = rect.x + rect.width / 2;
  const midY = rect.y + rect.height / 2;
  const right = rect.x + rect.width;
  const bottom = rect.y + rect.height;
  return [
    { handle: "nw", x: rect.x, y: rect.y },
    { handle: "n", x: midX, y: rect.y },
    { handle: "ne", x: right, y: rect.y },
    { handle: "e", x: right, y: midY },
    { handle: "se", x: right, y: bottom },
    { handle: "s", x: midX, y: bottom },
    { handle: "sw", x: rect.x, y: bottom },
    { handle: "w", x: rect.x, y: midY },
  ];
}

function hitTestCropHandle(
  px: number,
  py: number,
  rect: CropRect,
  hitRadius: number,
): CropHandle | null {
  for (const point of getHandlePoints(rect)) {
    if (Math.abs(px - point.x) <= hitRadius && Math.abs(py - point.y) <= hitRadius) {
      return point.handle;
    }
  }
  if (px >= rect.x && px <= rect.x + rect.width && py >= rect.y && py <= rect.y + rect.height) {
    return "move";
  }
  return null;
}

export default function ImageCropCanvas({
  source,
  crop,
  aspectRatio,
  isZh,
  onChange,
}: {
  source: LoadedImage;
  crop: CropRect;
  aspectRatio: number;
  isZh: boolean;
  onChange: (next: CropRect) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    handle: CropHandle;
    startX: number;
    startY: number;
    initialCrop: CropRect;
  } | null>(null);
  const [cursor, setCursor] = useState("crosshair");

  // 计算将屏幕像素映射到原图像素的比例，确保 390px 移动屏和桌面屏精准对齐。
  const toSourcePoint = useCallback(
    (event: ReactPointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0, hitRadius: 24 };
      const rect = canvas.getBoundingClientRect();
      const scaleX = rect.width > 0 ? source.width / rect.width : 1;
      const scaleY = rect.height > 0 ? source.height / rect.height : 1;
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
        hitRadius: Math.max(14, Math.round(16 * Math.max(scaleX, scaleY))),
      };
    },
    [source.height, source.width],
  );

  // 重绘预览画布：底图 + 半透明遮罩 + 高亮选区 + 三分线 + 8 向手柄。
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const maxDrawWidth = 1000;
    const drawScale = source.width > maxDrawWidth ? maxDrawWidth / source.width : 1;
    const drawW = Math.max(1, Math.round(source.width * drawScale));
    const drawH = Math.max(1, Math.round(source.height * drawScale));
    if (canvas.width !== drawW || canvas.height !== drawH) {
      canvas.width = drawW;
      canvas.height = drawH;
    }

    ctx.clearRect(0, 0, drawW, drawH);
    ctx.drawImage(source.image, 0, 0, drawW, drawH);

    // 外部暗角遮罩
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.fillRect(0, 0, drawW, drawH);

    const sx = crop.x * drawScale;
    const sy = crop.y * drawScale;
    const sw = Math.max(1, crop.width * drawScale);
    const sh = Math.max(1, crop.height * drawScale);

    // 还原裁剪选区原图亮度
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();
    ctx.drawImage(source.image, 0, 0, drawW, drawH);
    ctx.restore();

    // 三分参考线
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = Math.max(1, drawW / 700);
    ctx.setLineDash([4, 4]);
    for (let i = 1; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(sx + (sw * i) / 3, sy);
      ctx.lineTo(sx + (sw * i) / 3, sy + sh);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(sx, sy + (sh * i) / 3);
      ctx.lineTo(sx + sw, sy + (sh * i) / 3);
      ctx.stroke();
    }
    ctx.restore();

    // 选区边框
    const borderW = Math.max(2, Math.round(drawW / 320));
    ctx.strokeStyle = "#14b8a6";
    ctx.lineWidth = borderW;
    ctx.strokeRect(sx, sy, sw, sh);

    // 8 向拖拽手柄
    const handleSize = Math.max(10, Math.round(drawW / 55));
    const half = handleSize / 2;
    const points = getHandlePoints({ x: sx, y: sy, width: sw, height: sh });
    points.forEach((pt) => {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#0f766e";
      ctx.lineWidth = Math.max(2, Math.round(drawW / 360));
      ctx.fillRect(pt.x - half, pt.y - half, handleSize, handleSize);
      ctx.strokeRect(pt.x - half, pt.y - half, handleSize, handleSize);
    });
  }, [crop, source]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const point = toSourcePoint(event);
    const handle = hitTestCropHandle(point.x, point.y, crop, point.hitRadius);
    if (!handle) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      handle,
      startX: point.x,
      startY: point.y,
      initialCrop: crop,
    };
    setCursor(HANDLE_CURSORS[handle]);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const point = toSourcePoint(event);
    const active = dragRef.current;
    if (!active || active.pointerId !== event.pointerId) {
      const hovered = hitTestCropHandle(point.x, point.y, crop, point.hitRadius);
      setCursor(hovered ? HANDLE_CURSORS[hovered] : "crosshair");
      return;
    }

    event.preventDefault();
    const dx = point.x - active.startX;
    const dy = point.y - active.startY;
    onChange(
      applyCropDrag(
        active.initialCrop,
        active.handle,
        dx,
        dy,
        source.width,
        source.height,
        aspectRatio,
      ),
    );
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // 忽略已释放指针
      }
      dragRef.current = null;
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-center rounded border border-slate-200 bg-slate-900/5 p-2">
        <canvas
          ref={canvasRef}
          style={{ touchAction: "none", cursor }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block max-h-[460px] w-auto max-w-full select-none rounded shadow-sm"
          aria-label={isZh ? "可视化拖拽裁剪画布" : "Interactive crop canvas"}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          {isZh
            ? "拖动四角/边手柄调整选区，拖动框内平移位置。"
            : "Drag the 8 handles to resize, or drag inside the box to move."}
        </span>
        <span className="font-mono font-bold text-slate-800">
          {crop.width} × {crop.height}px
          {aspectRatio > 0 ? ` · ${isZh ? "已锁比例" : "Locked"}` : ""}
        </span>
      </div>
    </div>
  );
}
