"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "cyan" | "lime" | "sky";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 rounded-[var(--radius-md)] hover:-translate-y-0.5 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]";
    
    const variantStyles = {
      primary: "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] active:bg-[var(--color-accent)]/90 shadow-[var(--shadow-hard)] hover:shadow-[var(--shadow-glow-accent)]",
      secondary: "bg-[var(--color-bg-elevated)] text-[var(--color-fg)] border border-[var(--color-border)] hover:bg-[var(--color-bg-card)] hover:border-[var(--color-border-hover)] active:bg-[var(--color-bg-card)]",
      ghost: "bg-transparent text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] hover:bg-[var(--color-bg-elevated)] active:bg-[var(--color-bg-card)]",
      danger: "bg-[var(--color-error)] text-white hover:opacity-90 active:opacity-100 shadow-[var(--shadow-hard)]",
      cyan: "bg-[var(--color-cyan)] text-[var(--color-bg)] font-semibold hover:bg-[var(--color-cyan-hover)] active:bg-[var(--color-cyan)]/90 shadow-[var(--shadow-glow-cyan)]",
      lime: "bg-[var(--color-lime)] text-[var(--color-bg)] font-semibold hover:bg-[var(--color-lime-hover)] active:bg-[var(--color-lime)]/90 shadow-[var(--shadow-glow-lime)]",
      sky: "bg-[var(--color-sky)] text-[var(--color-bg)] font-semibold hover:bg-[var(--color-sky-hover)] active:bg-[var(--color-sky)]/90 shadow-[var(--shadow-glow-sky)]",
    };

    const sizeStyles = {
      sm: "px-3 py-1.5 text-xs",
      md: "px-4 py-2.5 text-sm",
      lg: "px-6 py-3 text-base",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        disabled={disabled || loading}
        aria-disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";