'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { isGoogleLoginEnabled, renderGoogleButton } from '@/lib/google-auth';
import { useAuth } from './useAuth';

export function useGoogleLogin() {
  const enabled = isGoogleLoginEnabled();
  const buttonRef = useRef<HTMLDivElement>(null);
  const { loginSocial } = useAuth();
  // Google keeps the callback from the first render, so it reads the latest loginSocial through a ref.
  const loginSocialRef = useRef(loginSocial);

  useEffect(() => {
    loginSocialRef.current = loginSocial;
  });

  useEffect(() => {
    const container = buttonRef.current;
    if (!enabled || !container) return;

    renderGoogleButton(container, (token) => {
      loginSocialRef.current(token).catch((err: unknown) => {
        toast.error(err instanceof Error ? err.message : 'Google sign-in failed');
      });
    }).catch((err: unknown) => {
      toast.error(err instanceof Error ? err.message : 'Google sign-in failed to load');
    });
  }, [enabled]);

  return { enabled, buttonRef };
}
