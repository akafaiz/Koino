"use client";

import { useEffect, useRef } from "react";
import { annotate } from "rough-notation";

interface RoughHighlightProps {
  children: React.ReactNode;
  type?: "highlight" | "strike-through" | "underline" | "circle" | "box" | "bracket" | "crossed-off";
  color?: string;
  strokeWidth?: number;
  padding?: number;
  animationDuration?: number;
  className?: string;
  delay?: number;
}

export function RoughHighlight({
  children,
  type = "highlight",
  color = "#FF5A1F",
  strokeWidth = 2,
  padding = 4,
  animationDuration = 800,
  className = "",
  delay = 0,
}: RoughHighlightProps) {
  const elementRef = useRef<HTMLElement>(null);
  const annotationRef = useRef<any>(null);

  useEffect(() => {
    if (elementRef.current) {
      annotationRef.current = annotate(elementRef.current, {
        type,
        color,
        strokeWidth,
        padding,
        animationDuration,
      });

      const timer = setTimeout(() => {
        annotationRef.current?.show();
      }, delay);

      return () => {
        clearTimeout(timer);
        annotationRef.current?.remove();
      };
    }
  }, [type, color, strokeWidth, padding, animationDuration, delay]);

  return <span ref={elementRef} className={className}>{children}</span>;
}

export function KoiHighlight({ children, delay = 0, ...props }: RoughHighlightProps) {
  return (
    <RoughHighlight
      type="highlight"
      color="#FF5A1F"
      strokeWidth={3}
      padding={6}
      animationDuration={1000}
      delay={delay}
      {...props}
    >
      {children}
    </RoughHighlight>
  );
}

export function KoiStrikeThrough({ children, delay = 0, ...props }: RoughHighlightProps) {
  return (
    <RoughHighlight
      type="strike-through"
      color="#EF4444"
      strokeWidth={3}
      padding={4}
      animationDuration={800}
      delay={delay}
      {...props}
    >
      {children}
    </RoughHighlight>
  );
}

export function KoiUnderline({ children, delay = 0, ...props }: RoughHighlightProps) {
  return (
    <RoughHighlight
      type="underline"
      color="#00D4FF"
      strokeWidth={2}
      padding={3}
      animationDuration={600}
      delay={delay}
      {...props}
    >
      {children}
    </RoughHighlight>
  );
}

export function KoiBox({ children, delay = 0, ...props }: RoughHighlightProps) {
  return (
    <RoughHighlight
      type="box"
      color="#A8FF00"
      strokeWidth={2}
      padding={6}
      animationDuration={800}
      delay={delay}
      {...props}
    >
      {children}
    </RoughHighlight>
  );
}

export function KoiBracket({ children, delay = 0, ...props }: RoughHighlightProps) {
  return (
    <RoughHighlight
      type="bracket"
      color="#FF5A1F"
      strokeWidth={2}
      padding={4}
      animationDuration={700}
      delay={delay}
      {...props}
    >
      {children}
    </RoughHighlight>
  );
}