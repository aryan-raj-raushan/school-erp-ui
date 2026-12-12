import { AuthContext, Role, type UserProfile } from '@/types';
import {
  SCHOOL_NAV_MAIN,
  SUPER_ADMIN_NAV_MAIN,
  PLATFORM_ROLE_NAV_MAIN,
  SCHOOL_NAV_SECONDARY,
  COMPANY_NAV_SECONDARY,
} from '@/constants/layout/app-sidebar.constants';
import type { NavItemConfig } from '@/types/layout/app-sidebar';

/**
 * Same nav-source selection AppSidebar uses to decide what to render —
 * extracted here so the route guard checks permissions against the exact
 * same nav tree the sidebar uses to decide what's visible, rather than a
 * second copy that could drift out of sync.
 */
export function selectNavMain(
  user: UserProfile | null,
  context: AuthContext | null,
): NavItemConfig[] {
  if (context !== AuthContext.COMPANY) return SCHOOL_NAV_MAIN;
  return user?.role === Role.SUPER_ADMIN ? SUPER_ADMIN_NAV_MAIN : PLATFORM_ROLE_NAV_MAIN;
}

function navUrls(navMain: NavItemConfig[]): string[] {
  return navMain
    .flatMap((item) => (item.items?.length ? item.items.map((sub) => sub.url) : [item.url]))
    .filter((url) => url && url !== '#');
}

function matchesAny(pathname: string, urls: string[]): boolean {
  return urls.some((url) => pathname === url || pathname.startsWith(`${url}/`));
}

const SCHOOL_NAV = [...SCHOOL_NAV_MAIN, ...SCHOOL_NAV_SECONDARY];
const COMPANY_NAVS = [SUPER_ADMIN_NAV_MAIN, PLATFORM_ROLE_NAV_MAIN, COMPANY_NAV_SECONDARY];

export function isPathInNav(pathname: string, navMain: NavItemConfig[]): boolean {
  return matchesAny(pathname, navUrls(navMain));
}

export function isCompanyOnlyPath(pathname: string): boolean {
  const schoolUrls = navUrls(SCHOOL_NAV);
  const companyUrls = COMPANY_NAVS.flatMap(navUrls).filter((url) => !schoolUrls.includes(url));
  return matchesAny(pathname, companyUrls) && !matchesAny(pathname, schoolUrls);
}

/**
 * Looks up which permissions (if any) a given pathname requires, based on
 * the same nav config that drives sidebar visibility. Returns undefined for
 * paths not represented in the nav tree at all (no enforcement — safer
 * default than accidentally locking out a valid route we don't know about).
 */
export function getRequiredPermissionsForPath(
  pathname: string,
  navMain: NavItemConfig[],
): string[] | undefined {
  const leaves: { url: string; permissions?: string[] }[] = [];
  for (const item of navMain) {
    if (item.items?.length) {
      for (const sub of item.items) {
        leaves.push({ url: sub.url, permissions: sub.permissions ?? item.permissions });
      }
    } else if (item.url !== '#') {
      leaves.push({ url: item.url, permissions: item.permissions });
    }
  }

  // Longest-prefix match, so '/fees/setup/anything' still matches '/fees/setup'.
  let best: { url: string; permissions?: string[] } | undefined;
  for (const leaf of leaves) {
    if (leaf.url === '#') continue;
    if (pathname === leaf.url || pathname.startsWith(`${leaf.url}/`)) {
      if (!best || leaf.url.length > best.url.length) best = leaf;
    }
  }

  return best?.permissions;
}

export function isPathBlocked(
  pathname: string,
  user: UserProfile | null,
  context: AuthContext | null,
  permissions: string[],
): boolean {
  const companyOnly = isCompanyOnlyPath(pathname);
  if (context !== AuthContext.COMPANY) {
    if (companyOnly) return true;
    const required = getRequiredPermissionsForPath(pathname, SCHOOL_NAV);
    return !!required?.length && !required.some((p) => permissions.includes(p));
  }
  const navMain = selectNavMain(user, context);
  if (companyOnly && !isPathInNav(pathname, [...navMain, ...COMPANY_NAV_SECONDARY])) return true;
  const required = getRequiredPermissionsForPath(pathname, navMain);
  return !!required?.length && !required.some((p) => permissions.includes(p));
}

