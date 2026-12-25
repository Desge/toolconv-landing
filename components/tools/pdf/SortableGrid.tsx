"use client";

import { useEffect, useRef, useState } from "react";

export type DragInsertPosition = "before" | "after";

export interface DragState {
  draggingId: string | null;
  overId: string | null;
  insertPosition: DragInsertPosition | null;
}

/**
 * 复用 HTML5 拖拽排序逻辑，同时暴露拖拽指示位置（before / after）。
 * 移动端触控场景仍由各工具保留显式「上移/下移」按钮兜底。
 */
export function useSortableDrag<T extends { id: string }>(
  items: T[],
  onReorder: (fromIndex: number, toIndex: number) => void,
  axis: "y" | "x" = "y",
) {
  const [dragState, setDragState] = useState<DragState>({
    draggingId: null,
    overId: null,
    insertPosition: null,
  });
  const draggingIdRef = useRef<string | null>(null);
  const insertPosRef = useRef<DragInsertPosition | null>(null);

  const handleDragStart = (event: React.DragEvent, id: string) => {
    draggingIdRef.current = id;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", id);
    setDragState({ draggingId: id, overId: null, insertPosition: null });
  };

  const handleDragOver = (event: React.DragEvent, targetId: string) => {
    event.preventDefault();
    if (!draggingIdRef.current || draggingIdRef.current === targetId) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const pos: DragInsertPosition = axis === "x"
      ? (event.clientX < rect.left + rect.width / 2 ? "before" : "after")
      : (event.clientY < rect.top + rect.height / 2 ? "before" : "after");
    insertPosRef.current = pos;
    event.dataTransfer.dropEffect = "move";
    setDragState((prev) => (prev.overId === targetId && prev.insertPosition === pos
      ? prev
      : { draggingId: draggingIdRef.current, overId: targetId, insertPosition: pos }));
  };

  const handleDrop = (event: React.DragEvent, targetId: string) => {
    event.preventDefault();
    const sourceId = draggingIdRef.current || event.dataTransfer.getData("text/plain");
    const pos = insertPosRef.current || "before";
    draggingIdRef.current = null;
    insertPosRef.current = null;
    setDragState({ draggingId: null, overId: null, insertPosition: null });

    if (!sourceId || sourceId === targetId) return;
    const sourceIndex = items.findIndex((item) => item.id === sourceId);
    const targetIndex = items.findIndex((item) => item.id === targetId);
    if (sourceIndex < 0 || targetIndex < 0) return;

    const rawInsert = pos === "before" ? targetIndex : targetIndex + 1;
    const finalIndex = sourceIndex < targetIndex ? rawInsert - 1 : rawInsert;
    const clamped = Math.max(0, Math.min(items.length - 1, finalIndex));
    if (clamped !== sourceIndex) {
      onReorder(sourceIndex, clamped);
    }
  };

  const handleDragEnd = () => {
    draggingIdRef.current = null;
    insertPosRef.current = null;
    setDragState({ draggingId: null, overId: null, insertPosition: null });
  };

  return {
    dragState,
    getDragProps: (id: string) => ({
      draggable: true,
      onDragStart: (event: React.DragEvent) => handleDragStart(event, id),
      onDragOver: (event: React.DragEvent) => handleDragOver(event, id),
      onDrop: (event: React.DragEvent) => handleDrop(event, id),
      onDragEnd: handleDragEnd,
    }),
  };
}

/**
 * 基于 IntersectionObserver 的可见性监听，用于大 PDF（>50 页）分批懒渲染缩略图。
 */
export function LazyObserveTile({
  onVisible,
  className,
  children,
}: {
  onVisible: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const calledRef = useRef(false);

  useEffect(() => {
    if (calledRef.current) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      calledRef.current = true;
      onVisible();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          calledRef.current = true;
          onVisible();
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onVisible]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
