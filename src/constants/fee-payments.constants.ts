import { PERMISSIONS, type RequiredPermission } from '@/constants/permissions.registry';

export type PaymentsTab = 'student' | 'monthly' | 'create' | 'structure' | 'receipt' | 'discount' | 'extra';

export const FEE_PAYMENTS_TABS: { value: PaymentsTab; label: string; permission?: RequiredPermission }[] = [
  { value: 'student',   label: 'Student Payment' },
  { value: 'monthly',   label: 'Monthly Payment' },
  { value: 'create',    label: 'Create / Generate Bills', permission: PERMISSIONS.fees.create },
  { value: 'structure', label: 'Structure View' },
  { value: 'receipt',   label: 'Demand Receipt' },
  { value: 'discount',  label: 'Bulk Discount', permission: PERMISSIONS.fees.approve },
  { value: 'extra',     label: 'Bulk Extra', permission: PERMISSIONS.fees.approve },
];

export const FEE_BILL_STATUS_COLORS: Record<string, 'success' | 'warning' | 'danger' | 'default' | 'primary'> = {
  PAID: 'success',
  PARTIAL: 'warning',
  PENDING: 'default',
  OVERDUE: 'danger',
  WAIVED: 'primary',
};

const ACADEMIC_MONTHS = [
  { l: 'Apr', n: 4 }, { l: 'May', n: 5 }, { l: 'Jun', n: 6 },
  { l: 'Jul', n: 7 }, { l: 'Aug', n: 8 }, { l: 'Sep', n: 9 },
  { l: 'Oct', n: 10 }, { l: 'Nov', n: 11 }, { l: 'Dec', n: 12 },
  { l: 'Jan', n: 1 }, { l: 'Feb', n: 2 }, { l: 'Mar', n: 3 },
];

const MONTH_NUM_LABELS: Record<string, string> = {
  '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr', '05': 'May', '06': 'Jun',
  '07': 'Jul', '08': 'Aug', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec',
};

export function buildMonthYearOpts(
  academicYearId: string,
  academicYears: { id: string; start_date?: string | null; name?: string; year_name?: string }[],
) {
  const ayObj = academicYears.find(y => y.id === academicYearId);
  const startYr = ayObj?.start_date
    ? new Date(ayObj.start_date).getFullYear()
    : parseInt((ayObj?.name ?? ayObj?.year_name ?? '').split('-')[0]) || new Date().getFullYear();
  return ACADEMIC_MONTHS.map(m => {
    const year = m.n >= 4 ? startYr : startYr + 1;
    return { label: `${m.l}-${year}`, value: `${year}-${String(m.n).padStart(2, '0')}` };
  });
}

export function monthValueToLabel(val: string) {
  const [year, num] = val.split('-');
  return num ? `${MONTH_NUM_LABELS[num] ?? num}-${year}` : val;
}

type BillAmounts = {
  total_amount: string;
  paid_amount: string;
  discount_amount?: string;
  late_fine_amount?: string;
};

/** What a bill asks for: the fee plus any late fine, less discounts. */
export function billPayable(bill: BillAmounts) {
  return (
    parseFloat(bill.total_amount) +
    parseFloat(bill.late_fine_amount ?? '0') -
    parseFloat(bill.discount_amount ?? '0')
  );
}

export function billBalanceDue(bill: BillAmounts) {
  return billPayable(bill) - parseFloat(bill.paid_amount);
}
