import { TokenStorage } from '@/lib/api-gateway/token.storage';
import { ImpersonationStorage } from '@/lib/impersonation.storage';
import { useAuthStore } from '@/store/auth.store';
import { useSchoolBrandStore } from '@/store/school.store';

/** Puts the stashed company session back in place of the school one. Returns false when nobody is impersonating. */
export function restoreImpersonationOrigin(): boolean {
  const origin = ImpersonationStorage.read();
  if (!origin) return false;

  ImpersonationStorage.clear();
  useSchoolBrandStore.getState().clearBrand();
  TokenStorage.save({ accessToken: origin.accessToken, refreshToken: origin.refreshToken }, origin.context);
  useAuthStore.getState().setAuth(origin.user, origin.context);
  useAuthStore.getState().setPermissions(origin.permissions);
  return true;
}
