import { LucideIcon } from "lucide-react";
import { Role } from "..";
import { type AppPermission } from "@/constants/permissions.registry";
import type { PlatformPermissionSlug } from "@/constants/platform-permissions.constants";

export interface NavSubItemConfig {
  title: string;
  url: string;
  /** User must have at least one of these permissions to see this sub-item */
  permissions?: (AppPermission | PlatformPermissionSlug)[];
  /** Kept for route permissions and page titles, but reached from inside its page instead of the sidebar */
  hidden?: boolean;
  /** Covers the whole school, so teachers limited to their own sections never get it, whatever their permissions */
  schoolWide?: boolean;
}

export interface NavItemConfig {
  title: string;
  url: string;
  icon: LucideIcon;
  /** Filter by enum role (legacy) */
  roles?: Role[];
  /** Filter by dynamic permission — user must have at least one */
  permissions?: (AppPermission | PlatformPermissionSlug)[];
  items?: NavSubItemConfig[];
  /** Extra paths that highlight this item, e.g. the hidden pages behind a hub link */
  matchUrls?: string[];
  /** Shows how many messages from parents are still unread */
  showsUnreadMessages?: boolean;
}
