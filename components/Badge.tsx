"use client";

import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "accent" | "success" | "muted" | "cyan";
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "accent", children, ...props }, ref) => {
    const variantStyles = {
      accent: "badge-accent",
      success: "badge-success",
      muted: "badge-muted",
      cyan: "badge-cyan",
    };

    return (
      <span
        ref={ref}
        className={cn(variantStyles[variant], className)}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";