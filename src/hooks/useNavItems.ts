'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { SCHOOL_NAV_SECONDARY, COMPANY_NAV_SECONDARY } from '@/constants/layout/app-sidebar.constants';
import { MOBILE_TAB_CANDIDATES, MOBILE_TAB_LIMIT } from '@/constants/mobile-nav.constants';
import { selectNavMain } from '@/lib/route-permissions';
import { useAuthStore } from '@/store/auth.store';
import { AuthContext } from '@/types';
import { findActiveItem, isActivePath } from '@/lib/nav-active';
import type { NavItemConfig } from '@/types/layout/app-sidebar';

export interface MobileTab {
  title: string;
  url: string;
  icon: NavItemConfig['icon'];
}

export function useNavItems() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const context = useAuthStore((s) => s.context);
  const permissions = useAuthStore((s) => s.permissions);

  return useMemo(() => {
    const isCompany = context === AuthContext.COMPANY;

    const secondarySource = isCompany ? COMPANY_NAV_SECONDARY : SCHOOL_NAV_SECONDARY;

    const permittedMain = selectNavMain(user, context)
      .map((item) => {
        if (!item.items?.length) return item;
        const items = item.items.filter(
          (sub) =>
            !(sub.schoolWide && user?.class_restricted) &&
            (!sub.permissions || sub.permissions.some((p) => permissions.includes(p))),
        );
        return { ...item, items };
      })
      .filter((item) => {
        const roleOk = !item.roles || (user?.role && item.roles.includes(user.role));
        const permOk = !item.permissions || item.permissions.some((p) => permissions.includes(p));
        const hasChildren = !item.items || item.items.length > 0;
        return roleOk && permOk && hasChildren;
      });

    const listedUrls = new Set(
      permittedMain.flatMap((item) => item.items ?? []).filter((sub) => !sub.hidden).map((sub) => sub.url),
    );

    const navMain = permittedMain.map((item): NavItemConfig => {
      if (!item.items?.length) return item;
      const visible = item.items.filter((sub) => !sub.hidden);
      if (visible.length > 0) return { ...item, items: visible };
      const matchUrls = item.items.map((sub) => sub.url).filter((url) => !listedUrls.has(url));
      return { ...item, items: undefined, matchUrls };
    });

    const navSecondary = secondarySource.filter(
      (item) =>
        (!item.roles || (user?.role && item.roles.includes(user.role))) &&
        (!item.permissions || item.permissions.some((p) => permissions.includes(p))),
    );

    let tabs: MobileTab[];
    if (isCompany) {
      tabs = navMain
        .filter((i) => i.url && i.url !== '#')
        .slice(0, MOBILE_TAB_LIMIT)
        .map((i) => ({ title: i.title.includes('Dashboard') ? 'Home' : i.title, url: i.url, icon: i.icon }));
    } else {
      tabs = MOBILE_TAB_CANDIDATES.filter(
        (t) => !t.permissions || t.permissions.some((p) => permissions.includes(p)),
      )
        .slice(0, MOBILE_TAB_LIMIT)
        .map(({ title, url, icon }) => ({ title, url, icon }));
    }

    const leaves: { title: string; url: string }[] = [];
    for (const item of [...permittedMain, ...navSecondary]) {
      if (item.items?.length) item.items.forEach((s) => leaves.push({ title: s.title, url: s.url }));
      else if (item.url && item.url !== '#') leaves.push({ title: item.title, url: item.url });
    }
    const current = findActiveItem(pathname, leaves);

    const isTabRoot = tabs.some((t) => pathname === t.url);

    return {
      navMain,
      navSecondary,
      tabs,
      pageTitle: current?.title ?? null,
      isTabRoot,
      isActive: (url: string) => isActivePath(pathname, url),
    };
  }, [pathname, user, context, permissions]);
}
