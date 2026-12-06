"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface WindowFrameProps {
  title?: string;
  children: ReactNode;
  className?: string;
  showControls?: boolean;
  onClose?: () => void;
}

export function WindowFrame({
  title,
  children,
  className,
  showControls = false,
  onClose,
}: WindowFrameProps) {
  return (
    <div className={cn("water-glass", className)}>
      {(title || showControls) && (
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
          {title && <span className="font-semibold text-white text-base">{title}</span>}
          {showControls && (
            <div className="flex items-center gap-2">
              <button className="w-7 h-7 rounded-[var(--radius-md)] bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-colors" aria-label="Close" onClick={onClose}>
                <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <button className="w-7 h-7 rounded-[var(--radius-md)] bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 transition-colors" aria-label="Minimize">
                <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
              </button>
              <button className="w-7 h-7 rounded-[var(--radius-md)] bg-green-500/20 hover:bg-green-500/30 text-green-400 transition-colors" aria-label="Maximize">
                <svg className="w-4 h-4 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
              </button>
            </div>
          )}
        </div>
      )}
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  );
}