"use client";

import { ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface KoiLogoProps extends ImgHTMLAttributes<HTMLImageElement> {
  size?: number;
  variant?: "light" | "dark";
}

export function KoiLogo({ size = 32, variant = "dark", className, ...props }: KoiLogoProps) {
  const src = variant === "light" ? "/koi-logo-light.png" : "/koi-logo-dark.png";

  return (
    <img
      src={src}
      alt="Koino"
      width={size}
      height={size}
      className={cn("object-contain", className)}
      {...props}
    />
  );
}