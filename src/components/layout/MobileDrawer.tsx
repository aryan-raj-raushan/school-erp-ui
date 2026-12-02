"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headset, LogOut, X } from "lucide-react";
import { Dialog as SheetPrimitive } from "radix-ui";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSidebar } from "@/components/ui/sidebar";
import { DrawerIconBox, DrawerLabel, DrawerChevron, DrawerCollapse, DrawerSubLink } from "@/components/ui/mobile-nav";
import { useDashboardLayout } from "@/hooks/useDashboardLayout";
import { useNavItems } from "@/hooks/useNavItems";
import { useSchoolLogo } from "@/hooks/useSchoolLogo";
import { APP } from "@/constants";
import { cn } from "@/lib/utils";
import { telHref, useSchoolSupport } from "./SupportContact";
import type { NavItemConfig } from "@/types/layout/app-sidebar";

const TINT = "color-mix(in srgb, var(--theme-gradient-from) 20%, transparent)";
const GRADIENT = "linear-gradient(135deg, var(--theme-gradient-from), var(--theme-gradient-to))";

function IconBox({ icon: Icon, active }: { icon: NavItemConfig["icon"]; active: boolean }) {
  return (
    <DrawerIconBox active={active} style={active ? { background: GRADIENT, color: "var(--theme-active-text)" } : undefined}>
      <Icon size={16} />
    </DrawerIconBox>
  );
}

function DrawerSection({
  item,
  isActive,
  isOpen,
  onToggle,
  onNavigate,
}: {
  item: NavItemConfig;
  isActive: (url: string) => boolean;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const children = item.items ?? [];

  if (children.length === 0) {
    const active = isActive(item.url) || (item.matchUrls?.some(isActive) ?? false);
    return (
      <Link
        href={item.url}
        onClick={onNavigate}
        className="flex min-h-11 items-center gap-3 rounded-xl px-2 active:bg-muted"
        style={active ? { background: TINT } : undefined}
      >
        <IconBox icon={item.icon} active={active} />
        <DrawerLabel active={active}>{item.title}</DrawerLabel>
      </Link>
    );
  }

  const sectionActive = children.some((c) => isActive(c.url));
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-2 text-left active:bg-muted"
      >
        <IconBox icon={item.icon} active={sectionActive} />
        <DrawerLabel active={sectionActive}>{item.title}</DrawerLabel>
        <DrawerChevron open={isOpen} />
      </button>

      <DrawerCollapse open={isOpen}>
        <div className="overflow-hidden">
          <ul className="mb-1 ml-[23px] flex flex-col border-l border-border pl-3">
            {children.map((sub) => {
              const active = isActive(sub.url);
              return (
                <li key={sub.url}>
                  <DrawerSubLink
                    href={sub.url}
                    onClick={onNavigate}
                    active={active}
                    style={active ? { background: TINT, color: "var(--foreground)" } : undefined}
                  >
                    <span className="truncate">{sub.title}</span>
                  </DrawerSubLink>
                </li>
              );
            })}
          </ul>
        </div>
      </DrawerCollapse>
    </div>
  );
}

const TILE = "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-medium active:bg-muted";

export function MobileDrawer() {
  const { openMobile, setOpenMobile } = useSidebar();
  const pathname = usePathname();
  const brand = useSchoolLogo();
  const support = useSchoolSupport();
  const { user, userInfo, logout } = useDashboardLayout();
  const { navMain, navSecondary, isActive } = useNavItems();
  const [picked, setPicked] = useState<{ path: string; title: string | null } | null>(null);

  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  // Only one group is open at a time; on each new page it defaults to the group holding that page.
  const activeSection = navMain.find((item) => item.items?.some((c) => isActive(c.url)))?.title ?? null;
  const openSection = picked?.path === pathname ? picked.title : activeSection;

  const close = () => setOpenMobile(false);
  const toggle = (title: string) => setPicked({ path: pathname, title: openSection === title ? null : title });

  const supportHref = support?.phone ? telHref(support) : support?.email ? `mailto:${support.email}` : null;

  const role = (user?.role ?? "").replace(/_/g, " ").toLowerCase();
  const subtitle = [role, brand?.name ?? APP.name].filter(Boolean).join(" · ");

  return (
    <Sheet open={openMobile} onOpenChange={setOpenMobile}>
      <SheetContent
        side="left"
        showCloseButton={false}
        data-native-chrome
        className="gap-0 overflow-hidden rounded-r-[24px] border-0 bg-background"
        style={{ width: "min(84vw, 320px)", maxWidth: "none", padding: 0 }}
      >
        <SheetPrimitive.Title className="sr-only">Navigation menu</SheetPrimitive.Title>
        <SheetPrimitive.Description className="sr-only">App navigation</SheetPrimitive.Description>

        <div
          className="flex shrink-0 items-center gap-3 border-b border-border px-4 pb-3"
          style={{ paddingTop: "calc(var(--sat, 0px) + 12px)" }}
        >
          <Avatar className="size-10">
            <AvatarFallback
              className="text-sm font-semibold"
              style={{ background: GRADIENT, color: "var(--theme-active-text)" }}
            >
              {userInfo.initials || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold leading-tight">{userInfo.fullName || "Welcome"}</p>
            <p className="truncate text-xs capitalize text-muted-foreground">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted active:bg-muted/70"
          >
            <X size={17} />
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {navMain.map((item) => (
            <DrawerSection
              key={item.title}
              item={item}
              isActive={isActive}
              isOpen={openSection === item.title}
              onToggle={() => toggle(item.title)}
              onNavigate={close}
            />
          ))}
        </nav>

        <div
          className="flex shrink-0 gap-1 border-t border-border px-2 pt-2"
          style={{ paddingBottom: "calc(var(--sab, 0px) + 8px)" }}
        >
          {navSecondary.map((item) => {
            const active = isActive(item.url);
            return (
              <Link
                key={item.url}
                href={item.url}
                onClick={close}
                className={cn(TILE, active ? "text-foreground" : "text-muted-foreground")}
                style={active ? { background: TINT } : undefined}
              >
                <item.icon size={18} />
                <span className="w-full truncate text-center">{item.title}</span>
              </Link>
            );
          })}
          {supportHref && (
            <a href={supportHref} className={cn(TILE, "text-muted-foreground")}>
              <Headset size={18} />
              <span>Support</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              close();
              logout();
            }}
            className={cn(TILE, "text-rose-600 active:bg-rose-500/10 dark:text-rose-400")}
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
