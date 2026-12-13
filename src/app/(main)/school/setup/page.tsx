"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LinkList, PageCol, PageHeader } from "@/components/ui";
import { useClassRestricted } from "@/hooks/useClassRestricted";
import { usePermissions } from "@/hooks/usePermissions";
import { SCHOOL_SETUP_GROUPS } from "@/constants/school-setup.constants";

export default function SchoolSetupPage() {
  const { hasAnyPermission } = usePermissions();
  const isClassRestricted = useClassRestricted();

  const groups = SCHOOL_SETUP_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !(item.schoolWide && isClassRestricted) && hasAnyPermission(...item.permissions),
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <PageCol>
      <PageHeader title="School Setup" subtitle="One-time configuration for your school. Pick what you want to set up." />

      <div className="flex flex-col gap-6 pb-4">
        {groups.map((group) => (
          <section key={group.title} className="flex flex-col gap-2.5">
            <h2 className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{group.title}</h2>

            <div className="md:hidden">
              <LinkList
                items={group.items.map((item) => ({
                  href: item.url,
                  label: item.title,
                  description: item.description,
                  icon: item.icon,
                }))}
              />
            </div>

            <div className="hidden gap-3 md:grid md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {group.items.map((item) => (
                <Link
                  key={item.url}
                  href={item.url}
                  className="group flex items-center gap-3.5 rounded-2xl border border-[var(--dash-border)] bg-[var(--dash-card)] p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
                    <item.icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.title}</span>
                    <span className="line-clamp-2 text-xs text-muted-foreground">{item.description}</span>
                  </span>
                  <ChevronRight size={16} className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </PageCol>
  );
}
