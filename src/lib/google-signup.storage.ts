import type { SocialSignupRequired } from '@/services/auth.service';

const KEY = 'auth:google-signup';

export const GoogleSignupStorage = {
  save(pending: SocialSignupRequired) {
    window.sessionStorage.setItem(KEY, JSON.stringify(pending));
  },
  read(): SocialSignupRequired | null {
    try {
      const raw = window.sessionStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as SocialSignupRequired) : null;
    } catch {
      return null;
    }
  },
  clear() {
    window.sessionStorage.removeItem(KEY);
  },
};
