"use client";

import { useEffect } from "react";
import { AuthService } from "@/services/auth.service";
import { TokenStorage } from "@/lib/api-gateway/token.storage";
import { useAuthStore } from "@/store/auth.store";

/** Keeps the profile and permissions current: on load, and whenever the app comes back to the foreground. */
export function useProfileRefresh(ready: boolean) {
  const setAuth = useAuthStore((s) => s.setAuth);
  const setPermissions = useAuthStore((s) => s.setPermissions);

  useEffect(() => {
    if (!ready) return;
    let active = true;

    function refresh() {
      const context = TokenStorage.getContext();
      if (!context || !TokenStorage.isAuthenticated()) return;
      AuthService.getMe()
        .then((profile) => {
          if (!active || TokenStorage.getContext() !== context) return;
          setAuth(profile, context);
          setPermissions(profile.permissions ?? []);
        })
        .catch(() => undefined);
    }

    function refreshWhenVisible() {
      if (document.visibilityState === "visible") refresh();
    }

    refresh();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [ready, setAuth, setPermissions]);
}
