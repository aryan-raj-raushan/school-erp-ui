export const PLATFORM_PERMISSIONS = {
  dashboard: "platform.dashboard.view",
  schools: "platform.schools.view",
  schoolsManage: "platform.schools.manage",
  schoolsApprove: "platform.schools.approve",
  schoolsLoginAs: "platform.schools.login_as",
  subscriptions: "platform.subscriptions.view",
  subscriptionsManage: "platform.subscriptions.manage",
  plans: "platform.plans.manage",
  billing: "platform.billing.view",
  billingManage: "platform.billing.manage",
  approvePayments: "platform.billing.approve_payments",
  rfidInventory: "platform.rfid_inventory.manage",
} as const;

export type PlatformPermissionSlug = (typeof PLATFORM_PERMISSIONS)[keyof typeof PLATFORM_PERMISSIONS];
