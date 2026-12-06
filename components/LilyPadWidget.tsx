"use client";

import { useState, useEffect, useRef, useCallback, useLayoutEffect } from "react";
import { cn } from "@/lib/utils";
import { gsap } from "gsap";
import Lenis from "lenis";

interface LilyPadWidgetProps {
  variant?: "calculator" | "settings" | "profit" | "default";
  position?: { top?: string; left?: string; right?: string; bottom?: string };
  onAction?: (action: string) => void;
  className?: string;
  decorative?: boolean;
}

const ICON_SVGS = {
  calculator: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <rect x="4" y="2" width="16" height="20" rx="2"/>
      <path d="M8 8h8M8 12h8M8 16h8M12 8v8"/>
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
    </svg>
  ),
  profit: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M18 15l-6-6-6 6M12 3v18"/>
    </svg>
  ),
  default: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
};

const VARIANT_ICONS = {
  calculator: "Calculator",
  settings: "Settings",
  profit: "Today's Profit",
  default: "Quick Action",
};

const FLOAT_ANIMATIONS = ["float", "float-slow", "float-fast"];

let lenisInstance: Lenis | null = null;

export function LilyPadWidget({
  variant = "default",
  position = {},
  onAction,
  className,
  decorative = false,
}: LilyPadWidgetProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showRipple, setShowRipple] = useState(false);
  const [floatAnimation] = useState(() => FLOAT_ANIMATIONS[Math.floor(Math.random() * FLOAT_ANIMATIONS.length)]);
  const [floatDelay] = useState(() => Math.random() * 8);
  const [floatDuration] = useState(() => 12 + Math.random() * 8);
  const rippleRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLButtonElement>(null);
  const decorativeRef = useRef<HTMLDivElement>(null);
  const gsapCtx = useRef<gsap.Context | null>(null);

  const Icon = ICON_SVGS[variant];
  const iconLabel = VARIANT_ICONS[variant];

  // Initialize Lenis for smooth scrolling (once globally)
  useLayoutEffect(() => {
    if (!lenisInstance && typeof window !== "undefined") {
      lenisInstance = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        lerp: 0.1,
        touchMultiplier: 2,
      });
      
      function raf(time: number) {
        lenisInstance?.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }, []);

  // GSAP fluid float animation for interactive pads
  useLayoutEffect(() => {
    if (decorative || !padRef.current) return;
    
    const element = padRef.current;
    gsapCtx.current = gsap.context(() => {
      // Organic floating motion with GSAP
      gsap.to(element, {
        y: `+=${15 + Math.random() * 10}`,
        x: `+=${-5 + Math.random() * 10}`,
        rotation: `+=${-2 + Math.random() * 4}`,
        duration: floatDuration + Math.random() * 4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: floatDelay,
      });

      // Subtle breathing scale
      gsap.to(element, {
        scale: 1.02,
        duration: 3 + Math.random() * 2,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: floatDelay + 1,
      });
    }, element);

    return () => {
      gsapCtx.current?.revert();
    };
  }, [decorative, floatDuration, floatDelay]);

  // GSAP fluid float animation for decorative pads
  useLayoutEffect(() => {
    if (!decorative || !decorativeRef.current) return;
    
    const element = decorativeRef.current;
    gsapCtx.current = gsap.context(() => {
      gsap.to(element, {
        y: `+=${15 + Math.random() * 10}`,
        x: `+=${-5 + Math.random() * 10}`,
        rotation: `+=${-2 + Math.random() * 4}`,
        duration: floatDuration + Math.random() * 4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: floatDelay,
      });

      gsap.to(element, {
        scale: 1.02,
        duration: 3 + Math.random() * 2,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: floatDelay + 1,
      });
    }, element);

    return () => {
      gsapCtx.current?.revert();
    };
  }, [decorative, floatDuration, floatDelay]);

  const handleClick = useCallback(() => {
    if (decorative) return;
    
    // GSAP click animation
    if (padRef.current) {
      gsap.to(padRef.current, {
        scale: 0.9,
        duration: 0.1,
        ease: "power2.out",
        yoyo: true,
        repeat: 1,
      });
    }
    
    setShowRipple(true);
    setTimeout(() => setShowRipple(false), 600);
    onAction?.(variant);
  }, [variant, onAction, decorative]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (decorative) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  }, [handleClick, decorative]);

  const baseSize = "w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-40 lg:h-40";

  if (decorative) {
    return (
      <div
        ref={decorativeRef}
        className={cn(
          "pixel-lily-pad relative",
          baseSize,
          "flex items-center justify-center",
          "select-none",
          "pointer-events-none",
          className
        )}
        style={{
          ...position,
        } as React.CSSProperties}
        aria-hidden="true"
      >
        <img
          src="/lily-pad.png"
          alt=""
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          style={{
            filter: "drop-shadow(0 6px 16px rgba(0,0,0,0.6)) drop-shadow(0 0 12px rgba(168,255,0,0.4))",
            imageRendering: "pixelated",
            opacity: 0.7,
          }}
          aria-hidden="true"
        />

        <div
          className="relative z-10 flex items-center justify-center"
          style={{ color: "rgba(34,197,94,0.85)" }}
        >
          <span className="transition-transform duration-300 ease-out">
            {Icon}
          </span>
        </div>
      </div>
    );
  }

  return (
    <button
      ref={padRef}
      className={cn(
        "pixel-lily-pad relative",
        baseSize,
        "flex items-center justify-center",
        "select-none touch-none",
        className
      )}
      style={{
        ...position,
      } as React.CSSProperties}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => {
        setIsHovered(true);
        if (padRef.current) {
          gsap.to(padRef.current, {
            y: "-=8",
            scale: 1.05,
            rotation: "+=3",
            duration: 0.4,
            ease: "back.out(1.5)",
          });
        }
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        if (padRef.current) {
          gsap.to(padRef.current, {
            y: "+=0",
            scale: 1,
            rotation: "+=0",
            duration: 0.5,
            ease: "elastic.out(1, 0.5)",
          });
        }
      }}
      tabIndex={0}
      aria-label={iconLabel}
      type="button"
    >
      <img
        src="/lily-pad.png"
        alt=""
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        style={{
          filter: isHovered
            ? "drop-shadow(0 12px 32px rgba(0,0,0,0.7)) drop-shadow(0 0 24px rgba(34,197,94,0.5))"
            : "drop-shadow(0 6px 16px rgba(0,0,0,0.6)) drop-shadow(0 0 12px rgba(168,255,0,0.4))",
          imageRendering: "pixelated",
          transition: "filter 0.3s ease-out",
        }}
        aria-hidden="true"
      />

      <div
        className="relative z-10 flex items-center justify-center"
        style={{ color: "rgba(34,197,94,0.95)" }}
      >
        <span className="transition-transform duration-200 ease-out hover:scale-110 active:scale-90">
          {Icon}
        </span>
      </div>

      {showRipple && (
        <div
          ref={rippleRef}
          className="ripple-ring absolute"
          style={{
            inset: "-30%",
            borderColor: "#22C55E",
            borderWidth: "2px",
          }}
          aria-hidden="true"
        />
      )}

      {isHovered && (
        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap animate-slide-up z-20">
          <span className="glass px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-medium text-[var(--color-fg)] shadow-[var(--shadow-lg)]">
            {iconLabel}
          </span>
        </div>
      )}
    </button>
  );
}

export function LilyPadField({
  children,
  className,
  onAction,
}: { children?: React.ReactNode; className?: string; onAction?: (action: string) => void }) {
  const [pads] = useState([
    { variant: "calculator" as const, top: "12%", left: "4%", delay: 0, duration: 20 },
    { variant: "settings" as const, top: "12%", right: "4%", delay: 1.5, duration: 24 },
    { variant: "profit" as const, bottom: "18%", left: "6%", delay: 3, duration: 18 },
    { variant: "default" as const, bottom: "18%", right: "6%", delay: 4.5, duration: 22 },
    // Additional pads for more presence
    { variant: "calculator" as const, top: "50%", left: "2%", delay: 6, duration: 26 },
    { variant: "profit" as const, top: "50%", right: "2%", delay: 7.5, duration: 28 },
  ]);

  return (
    <div className={cn("fixed inset-0 pointer-events-none z-10", className)} aria-hidden="true">
      {pads.map((pad, i) => (
        <LilyPadWidget
          key={i}
          variant={pad.variant}
          position={{
            top: pad.top,
            left: pad.left,
            right: pad.right,
            bottom: pad.bottom,
          }}
          onAction={onAction}
          decorative={true}
        />
      ))}
      <div className="absolute inset-0 pointer-events-none z-0">{children}</div>
    </div>
  );
}