"use client";

import { useCallback, useRef, useState, type CSSProperties, type ReactNode } from "react";

interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  /** Initial width of the left pane as a percentage (10–90). */
  defaultLeft?: number;
  minLeft?: number;
  maxLeft?: number;
}

/**
 * Two panes split horizontally on desktop with a draggable gutter, stacked
 * vertically on mobile (where the gutter is hidden and each pane takes half).
 */
export function SplitPane({
  left,
  right,
  defaultLeft = 50,
  minLeft = 15,
  maxLeft = 85,
}: SplitPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftPct, setLeftPct] = useState(defaultLeft);
  const [dragging, setDragging] = useState(false);

  const clamp = useCallback(
    (pct: number) => Math.min(maxLeft, Math.max(minLeft, pct)),
    [minLeft, maxLeft],
  );

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer may not be capturable (e.g. synthetic events); dragging still works.
    }
    setDragging(true);
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setLeftPct(clamp(((e.clientX - rect.left) / rect.width) * 100));
    },
    [dragging, clamp],
  );

  const endDrag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // no-op
    }
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft") setLeftPct((p) => clamp(p - 2));
      else if (e.key === "ArrowRight") setLeftPct((p) => clamp(p + 2));
    },
    [clamp],
  );

  return (
    <div
      ref={containerRef}
      className={`flex min-h-0 flex-1 flex-col md:flex-row ${
        dragging ? "cursor-col-resize select-none" : ""
      }`}
      style={{ "--split-left": `${leftPct}%` } as CSSProperties}
    >
      <div
        className={`relative min-h-0 min-w-0 flex-1 border-b border-slate-200 md:flex-none md:border-b-0 md:[flex-basis:var(--split-left)] dark:border-slate-800 ${
          dragging ? "pointer-events-none" : ""
        }`}
      >
        {left}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panels"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onDoubleClick={() => setLeftPct(defaultLeft)}
        onKeyDown={onKeyDown}
        className="hidden w-1 shrink-0 cursor-col-resize bg-slate-200 transition-colors hover:bg-blue-500 focus-visible:bg-blue-500 focus-visible:outline-none md:block dark:bg-slate-800"
      />

      <div
        className={`relative min-h-0 min-w-0 flex-1 ${dragging ? "pointer-events-none" : ""}`}
      >
        {right}
      </div>
    </div>
  );
}
