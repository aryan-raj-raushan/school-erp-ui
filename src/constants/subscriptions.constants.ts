import type { BadgeVariant } from '@/components/ui/badge';
import type { PlanType, SubscriptionStatus } from '@/types';

export const SUBSCRIPTION_STATUS_BADGE: Record<SubscriptionStatus, BadgeVariant> = {
  ACTIVE: 'success',
  PENDING: 'warning',
  TRIAL: 'warning',
  CANCELLED: 'danger',
  EXPIRED: 'danger',
  REPLACED: 'default',
};

export const SUBSCRIPTION_STATUS_OPTIONS: { value: SubscriptionStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'TRIAL', label: 'Trial' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REPLACED', label: 'Replaced' },
];

export const PLAN_TYPE_OPTIONS = [
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'HALF_YEARLY', label: 'Half-Yearly' },
  { value: 'ANNUAL', label: 'Annual' },
  { value: 'CUSTOM', label: 'Custom' },
] as const;

/** Pricing that can be typed in for a single school. */
export const CUSTOM_BILLING_MODEL_OPTIONS = [
  { value: 'FLAT', label: 'Flat Price' },
  { value: 'PER_STUDENT', label: 'Per Student' },
] as const;

export const BILLING_MODEL_OPTIONS = [
  ...CUSTOM_BILLING_MODEL_OPTIONS,
  { value: 'PER_SEAT', label: 'Per Seat' },
] as const;

export const SEAT_CYCLE_OPTIONS = [
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'ANNUAL', label: 'Yearly' },
] as const;

export const RESTRICTION_MODE_OPTIONS = [
  { value: 'NONE', label: 'None' },
  { value: 'SOFT', label: 'Soft — block selected modules' },
  { value: 'PARTIAL', label: 'Partial — block create/update/delete' },
  { value: 'COMPLETE', label: 'Complete suspension' },
] as const;

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'QR_CODE', label: 'QR Code' },
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'RAZORPAY', label: 'Online' },
] as const;

export const CYCLE_UNIT: Record<PlanType, string> = {
  MONTHLY: 'month',
  QUARTERLY: 'quarter',
  HALF_YEARLY: 'half-year',
  ANNUAL: 'year',
  CUSTOM: 'month',
};

export const CHANGE_PLAN_DIALOG = {
  action: 'Change plan',
  title: 'Change plan',
  current: (school: string, plan: string) => `${school} is on ${plan}.`,
  plan: 'New plan',
  selectPlan: 'Select a plan',
  maxStudents: 'Max students',
  maxStaff: 'Max staff',
  seats: 'Seats',
  seatsPlaceholder: 'e.g. 150',
  billing: 'Billing',
  planLimit: "Plan's limit",
  unlimited: 'Unlimited',
  keepPlan: (plan: string) => `Keep ${plan}, change limits only`,
  keepSeatPlan: (plan: string) => `Keep ${plan}, change seats only`,
  startNow: 'End the trial and start this plan today',
  startNowHint: 'The remaining free days are lost and billing starts today.',
  afterTrialHint: (date: string) => `The free trial continues until ${date}. The plan then starts by itself.`,
  submit: 'Change plan',
  schedule: 'Schedule change',
  dismiss: 'Close',
  scheduled: (plan: string, date: string) => `Moves to ${plan} on ${date}`,
  scheduledLimits: (date: string) => `New limits from ${date}`,
  startScheduled: 'Start plan now',
  startScheduledConfirm: (plan: string) => `End the free trial today and start ${plan}? Billing starts today.`,
  dropAfterTrial: 'Remove upcoming plan',
  dropAfterTrialConfirm: (plan: string) =>
    `Remove ${plan}? The free trial continues, and the school becomes read-only when it ends.`,
  cancelScheduled: 'Keep current plan',
  cancelScheduledConfirm: (plan: string) => `Drop the scheduled change and stay on ${plan} with its current limits?`,
} as const;

export const PLAN_PREVIEW = {
  direction: { NEW: 'New plan', UPGRADE: 'Upgrade', DOWNGRADE: 'Downgrade', SWITCH: 'Switch' },
  starts: 'Starts',
  now: 'Now',
  price: 'Price',
  closing: 'Final bill for the current plan',
  credit: 'Credit on next bills',
  seats: 'Seats',
  extra: 'Extra for this billing period',
  nextBill: 'Next bill',
  afterThat: 'After that',
  amountOn: (amount: string, date: string) => `${amount} on ${date}`,
  firstBill: 'First bill',
  endDate: 'Ends',
} as const;

export const RENEW_DIALOG = {
  action: 'Renew',
  title: 'Renew subscription',
  active: (school: string, endDate: string) => `${school}'s term ends on ${endDate}. The new term continues from that date.`,
  expired: (school: string, endDate: string) =>
    `${school}'s subscription ended on ${endDate}. It continues from that date if the grace period is still running, otherwise from today.`,
  plan: 'Plan',
  samePlan: (plan: string) => `Same terms (${plan})`,
  term: 'Renew for',
  openEnded: 'Until cancelled',
  seats: 'Seats',
  billing: 'Billing',
  termOption: (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`,
  termCounts: [1, 2, 3, 6, 12],
  submit: 'Renew',
  dismiss: 'Close',
} as const;

export const MY_PLAN = {
  title: 'My plan',
  none: 'You have no active plan. Choose one below to get started.',
  expired: (date: string) => `Your plan ended on ${date}. Choose a plan to continue.`,
  trialEnds: (date: string) => `Free trial until ${date}`,
  ends: (date: string) => `Runs until ${date}`,
  credit: (amount: string) => `${amount} credit will be used on your next bills`,
  students: 'Students',
  staff: 'Staff',
  unlimited: 'Unlimited',
  available: 'Available plans',
  noPlans: 'To change your plan, please contact support.',
  current: 'Current plan',
  upgrade: 'Upgrade',
  choose: 'Choose plan',
  confirmTitle: (plan: string) => `Move to ${plan}?`,
  seatsLeft: (count: number) => `Only ${count} student seat${count === 1 ? '' : 's'} left.`,
  seatsFull: 'All student seats are used. You cannot add more students.',
  studentCount: 'How many students do you want a price for?',
  perCycle: { MONTHLY: 'Billed monthly', ANNUAL: 'Billed yearly' },
  yearlySaving: (percent: number) => `${percent}% off`,
  manage: 'View plan',
} as const;

export const ADD_SEATS = {
  title: 'Add seats',
  description: 'New seats work right away. For this billing period you pay only for the days left.',
  option: (seats: number) => `${seats} seats`,
  extra: (amount: string) => `+${amount} for this billing period`,
  custom: 'Or enter the total seats you need',
  customPlaceholder: (seats: number) => `More than ${seats}`,
  confirmTitle: (seats: number) => `Increase to ${seats} seats?`,
  confirm: 'Add seats',
} as const;

export const SUBSCRIPTIONS_PAGE = {
  title: 'Subscriptions',
  description: 'Assign billing plans and prepaid policy to schools',
  addButton: 'Assign Subscription',
  table: {
    school: 'School',
    plan: 'Plan',
    students: 'Students',
    staff: 'Staff',
    status: 'Status',
    nextBill: 'Next bill / Trial ends',
    actions: 'Actions',
  },
  empty: 'No subscriptions yet',
  filters: {
    allStatuses: 'All statuses',
    allSchools: 'All schools',
  },
  remindAction: 'Send expiry reminder',
  remindConfirm: (school: string) =>
    `Email ${school} a reminder that its subscription is ending, with a link to its invoices?`,
  remindSending: 'Sending reminder email…',
  extendDays: 'Days to extend',
  extendSubmit: 'Extend',
  extendDismiss: 'Close',
  extendDefaultDays: 7,
  extendMaxDays: 365,
  cancelAction: 'Cancel subscription',
  cancelTitle: 'Cancel subscription?',
  cancelDescription: (school: string, plan: string) =>
    `${school} will lose access under the "${plan}" plan. Fees already billed are not refunded. This cannot be undone.`,
  cancelPrompt: 'Reason for cancellation (optional)',
  extendTrialAction: 'Extend trial',
  extendTrialDescription: (school: string, endDate: string) =>
    `${school}'s free trial ends on ${endDate}. The extra days are added to that date, or to today if it has already passed. A plan set to start after the trial moves with it.`,
  cancelTrialAction: 'Cancel trial',
  cancelTrialTitle: 'Cancel free trial?',
  cancelTrialDescription: (school: string) =>
    `${school}'s free trial ends today, along with any plan set to start after it. The school becomes read-only overnight until it gets a plan. Nothing is billed.`,
  cancelTrialDismiss: 'Keep trial',
  cancelSubmit: 'Cancel subscription',
  cancelDismiss: 'Keep subscription',
  form: {
    title: 'Assign Subscription',
    school: 'School *',
    sections: {
      plan: 'Plan',
      custom: 'Custom Plan',
      policy: 'Billing Policy',
    },
    existingPlan: 'Use existing plan',
    customPlanHint: 'No plan selected — define pricing inline for this school only.',
    planName: 'Plan Name *',
    planType: 'Billing Cycle *',
    billingModel: 'Billing Model *',
    amount: 'Flat Amount (₹) *',
    pricePerStudent: 'Price per Student (₹) *',
    maxStudents: 'Max Students',
    maxStaff: 'Max Staff',
    seats: 'Seats',
    seatsHint: 'The school is billed for these seats, whether they are filled or not.',
    seatsRequired: 'Enter the number of seats',
    limitsHint: "Leave blank to use the plan's limits. A custom plan with no limit is unlimited.",
    startDate: 'Start Date',
    startDateHint: 'Leave blank to start today. For a school on a free trial, the plan then starts when the trial ends.',
    endDate: 'End Date',
    trial: 'Free Trial',
    trialHint: 'No invoices until the trial ends; paid billing cycles start from the trial end date.',
    trialEndDate: 'Trial End Date *',
    autoRenew: 'Auto-Renew',
    autoRenewHint: 'When End Date is reached, automatically extend it by one billing cycle instead of expiring — until manually cancelled.',
    gracePeriod: 'Grace Period (days)',
    restrictionMode: 'Restriction Mode',
    restrictedResources: 'Restricted Modules (Soft mode only)',
    paymentMethods: 'Allowed Payment Methods',
    submit: 'Assign',
    cancel: 'Cancel',
  },
  placeholders: {
    planName: 'Monthly Plan',
    amount: '999',
    pricePerStudent: '10',
    maxStudents: '500',
    maxStaff: '50',
    selectSchool: 'Select school',
    selectPlan: 'Select a plan (or leave blank for custom)',
    gracePeriod: '0',
  },
} as const;

export const SUBSCRIPTION_DETAILS = {
  viewAction: 'View details',
  sections: {
    seats: 'Seats',
    billing: 'Billing',
    invoices: 'Recent invoices',
    history: 'Plan history',
  },
  students: 'Students',
  staff: 'Staff',
  unlimited: 'Unlimited',
  seatsLeft: (left: number) => `${left} left`,
  full: 'Full — cannot add more',
  cycleAmount: 'Bill per cycle',
  nextBill: 'Next bill',
  credit: 'Credit balance',
  started: 'Started',
  trialEnds: 'Trial ends',
  ends: 'Ends',
  noEnd: 'Runs until cancelled',
  autoRenew: 'Auto-renews',
  grace: 'Grace period',
  graceDays: (days: number) => `${days} day(s)`,
  onNonPayment: 'If unpaid',
  paymentMethods: 'Payment methods',
  noInvoices: 'No invoices yet',
  invoiceTable: { number: 'Invoice', period: 'Period', total: 'Total', paid: 'Paid', status: 'Status' },
  now: 'now',
  loading: 'Loading…',
} as const;

export const SUBSCRIPTIONS_VIEW_OPTIONS = [
  { value: 'current', label: 'Current plan per school' },
  { value: 'all', label: 'Full history' },
] as const;
