'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { ROUTES } from '@/constants';
import { isPathBlocked } from '@/lib/route-permissions';

/**
 * Route-level permission enforcement. Until now, a lacking permission only
 * hid the sidebar link — a user who knew/bookmarked a URL (e.g. /fees/setup)
 * could still load the full page shell, with individual API calls 403-ing
 * server-side. This closes that gap using the exact same nav config the
 * sidebar already uses to decide what's visible.
 */
export function RouteGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const context = useAuthStore((s) => s.context);
  const permissions = useAuthStore((s) => s.permissions);
  const lastContext = useRef(context);

  const blocked = isAuthenticated && pathname !== ROUTES.unauthorized && isPathBlocked(pathname, user, context, permissions);

  useEffect(() => {
    if (lastContext.current !== context) {
      lastContext.current = context;
      return;
    }
    if (blocked) router.replace(ROUTES.unauthorized);
  }, [blocked, context, router]);

  return blocked ? null : <>{children}</>;
}
