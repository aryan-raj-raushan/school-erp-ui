'use client';

import { type ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { type RequiredPermission } from '@/constants/permissions.registry';

interface PermissionGateProps {
  /** Required permission, or a list of which any one is enough */
  permission: RequiredPermission;
  /** Rendered when user lacks permission (default: nothing) */
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * Renders children only if the current user has the given permission(s).
 *
 * Usage:
 *   <PermissionGate permission="students.create">
 *     <Button onClick={navigateToNew}>Add Student</Button>
 *   </PermissionGate>
 */
export function PermissionGate({ permission, fallback = null, children }: PermissionGateProps) {
  const { can } = usePermissions();
  return can(permission) ? <>{children}</> : <>{fallback}</>;
}
