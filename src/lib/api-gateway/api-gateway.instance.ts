import { ApiGateway } from './api-gateway';
import { ROUTES } from '@/constants';
import { restoreImpersonationOrigin } from '@/lib/restore-impersonation-origin';
import { useAuthStore } from '@/store/auth.store';

// Every request waiting on the same failed refresh reports it; only the first may act, or the
// second would discard the session the first one just restored. The page load resets this.
let isLeaving = false;

function handleAuthFailure() {
  if (typeof window === 'undefined' || isLeaving) return;
  isLeaving = true;

  if (restoreImpersonationOrigin()) {
    window.location.href = ROUTES.dashboard;
    return;
  }
  useAuthStore.getState().clearAuth();
  window.location.href = ROUTES.login;
}

export const apiGateway = new ApiGateway(
  {
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? '',
    timeout: 15_000,
  },
  handleAuthFailure,
);
