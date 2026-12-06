"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export function useAuthGuard(options?: { redirectTo?: string }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const redirectTo = options?.redirectTo || "/login";

  useEffect(() => {
    if (!loading && !user) {
      router.push(`${redirectTo}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [user, loading, router, pathname, redirectTo]);

  return { user, loading };
}

export function useGuestGuard(options?: { redirectTo?: string }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const redirectTo = options?.redirectTo || "/pos";

  useEffect(() => {
    if (!loading && user) {
      router.push(redirectTo);
    }
  }, [user, loading, router, redirectTo]);

  return { user, loading };
}