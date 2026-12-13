import { AuthContext, Role, type UserProfile } from '@/types';
import {
  SCHOOL_NAV_MAIN,
  SUPER_ADMIN_NAV_MAIN,
  PLATFORM_ROLE_NAV_MAIN,
  SCHOOL_NAV_SECONDARY,
  COMPANY_NAV_SECONDARY,
} from '@/constants/layout/app-sidebar.constants';
import type { NavItemConfig } from '@/types/layout/app-sidebar';
import { SCHOOL_ROUTE_RULES, type RouteRule } from '@/constants/layout/route-rules.constants';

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

function navRules(navMain: NavItemConfig[]): RouteRule[] {
  return navMain
    .flatMap<RouteRule>((item) =>
      item.items?.length
        ? item.items.map((sub) => ({ ...sub, permissions: sub.permissions ?? item.permissions }))
        : [item],
    )
    .filter((rule) => rule.url !== '#');
}

/**
 * The rule with the longest url covering the path, so '/fees/setup/anything'
 * still matches '/fees/setup'. Undefined for paths no rule covers (no
 * enforcement — safer than locking out a valid route we don't know about).
 */
function findRouteRule(pathname: string, rules: RouteRule[]): RouteRule | undefined {
  return rules
    .filter((rule) => matchesAny(pathname, [rule.url]))
    .reduce<RouteRule | undefined>((best, rule) => (best && best.url.length >= rule.url.length ? best : rule), undefined);
}

function lacksPermission(rule: RouteRule | undefined, permissions: string[]): boolean {
  return !!rule?.permissions?.length && !rule.permissions.some((p) => permissions.includes(p));
}

const SCHOOL_RULES = [...navRules(SCHOOL_NAV), ...SCHOOL_ROUTE_RULES];

export function isPathBlocked(
  pathname: string,
  user: UserProfile | null,
  context: AuthContext | null,
  permissions: string[],
): boolean {
  const companyOnly = isCompanyOnlyPath(pathname);
  if (context !== AuthContext.COMPANY) {
    if (companyOnly) return true;
    const rule = findRouteRule(pathname, SCHOOL_RULES);
    return (
      (!!rule?.schoolWide && !!user?.class_restricted) ||
      (!!rule?.roles && !!user && !rule.roles.includes(user.role)) ||
      lacksPermission(rule, permissions)
    );
  }
  const navMain = selectNavMain(user, context);
  if (companyOnly && !isPathInNav(pathname, [...navMain, ...COMPANY_NAV_SECONDARY])) return true;
  return lacksPermission(findRouteRule(pathname, navRules(navMain)), permissions);
}

