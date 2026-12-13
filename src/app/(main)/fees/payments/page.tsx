'use client';

import { useMemo } from 'react';
import { isNativeApp } from '@/lib/platform';
import {
  Printer,
  AlertTriangle,
  CreditCard,
  Users,
  FilePlus,
  LayoutGrid,
  FileText,
  Plus,
  User,
  Phone,
  Mail,
  BookOpen,
  Hash,
  Zap,
  Tag,
} from 'lucide-react';
import {
  Div,
  P,
  Span,
  Button,
  Badge,
  Spinner,
  FormField,
  Input,
  FormCard,
  SectionCard,
  WarnBanner,
  PageHeader,
  PageCol,
  DataTable,
  type ColumnDef,
  StackedTable,
  ResponsiveSelect,
  ResponsiveModalContainer,
  SegmentedControl,
} from '@/components/ui';
import { Tabs } from '@/components/ui/tabs';
import { useFeesPayments } from '@/hooks/useFeesPayments';
import { useFeesSetup } from '@/hooks/useFeesSetup';
import type { FeeBill, PaymentMode } from '@/services/fees.service';
import { useIsMobile } from '@/hooks/use-mobile';
import { FeePaymentSheet } from '@/components/finance/FeePaymentSheet';
import {
  FEE_PAYMENTS_TABS, FEE_BILL_STATUS_COLORS,
  buildMonthYearOpts, monthValueToLabel, billBalanceDue, billPayable,
} from '@/constants/fee-payments.constants';
import { PERMISSIONS } from '@/constants/permissions.registry';
import { SessionPicker } from '@/components/shared/SessionPicker';

type BillRow = Omit<FeeBill, 'bill_month' | 'due_date'> & { bill_month?: string; due_date?: string };

type MonthlyDueRow = {
  student_id: string;
  admission_number?: string;
  student_name: string;
  father_name?: string;
  phone?: string;
  due_amount: string;
};

type StructureRow = {
  fee_type_id: string;
  fee_type_name: string;
  frequency: string;
  applicable_months?: string[];
  amount?: string;
};

export default function FeePaymentsPage() {
  const isMobile = useIsMobile();
  const {
    tab, setTab,
    studentFilter,
    selectedStudentId,
    payingBill,
    payForm, setPayForm,
    addFeeModal, setAddFeeModal,
    addFeeForm, setAddFeeForm,
    monthlyFilter, setMonthlyFilter,
    payingDue,
    createForm, setCreateForm,
    createScope, setCreateScope,
    createClassId,
    structFilter, setStructFilter,
    receiptFilter, setReceiptFilter,
    discountForm, setDiscountForm,
    extraForm, setExtraForm,
    confirmDiscount, setConfirmDiscount,
    confirmExtra, setConfirmExtra,
    openPayBillModal, openPayDueModal, closePayModal, openAddFeeModal,
    handleSessionChange, handleClassChange, handleStudentChange,
    handleCreateSessionChange, handleCreateClassChange,
    handlePayBill, handleAddFee, handleMonthlyPay, handleCreateBill, handleGenerateClassBills,
    handleBulkDiscount, handleBulkExtra,
    classStudents, loadingClassStudents,
    selectedStudent, studentParents,
    studentStructure, loadingStudentStructure,
    fetchStudentData,
    generatingBills, generateStudentBills,
    historyBill, billPayments, loadingBillPayments,
    openBillHistory, closeBillHistory, reversePayment,
    discountBill, billDiscountForm, setBillDiscountForm,
    openBillDiscount, closeBillDiscount, handleBillDiscount,
    studentBills, loadingStudentBills,
    financeAccounts,
    monthlyDues, loadingMonthlyDues, fetchMonthlyDues,
    structureView, loadingStructureView, fetchStructureView,
    feePlans,
    allFeeTypes,
    demandReceipts, loadingDemandReceipt, fetchDemandReceipt,
    createStudents, loadingCreateStudents,
    regularPlanId,
    PAYMENT_MODES,
  } = useFeesPayments();

  const receiptRangeReversed =
    !!receiptFilter.month_from && !!receiptFilter.month_to && receiptFilter.month_from > receiptFilter.month_to;

  const { academicYears, classes } = useFeesSetup();

  // Bill columns with DataTable
  const billColumns = useMemo<ColumnDef<BillRow>[]>(() => [
    {
      accessorKey: 'fee_type_name',
      header: 'Fee Type',
      meta: { primary: true },
    },
    {
      id: 'action',
      header: 'Action',
      cell: ({ row }) => {
        const bill = { ...row.original, bill_month: row.original.bill_month ?? null, due_date: row.original.due_date ?? null };
        const due = billBalanceDue(bill);
        const isOpen = bill.status !== 'PAID' && bill.status !== 'WAIVED' && due > 0;
        return (
          <Div type="row" gap="xs">
            {isOpen && (
              <>
                <Button permission={PERMISSIONS.fees.approve} size="sm" onClick={() => openPayBillModal(bill, due)}>
                  <CreditCard className="w-3.5 h-3.5 mr-1" /> Pay
                </Button>
                <Button permission={PERMISSIONS.fees.approve} size="sm" variant="outline" onClick={() => openBillDiscount(bill)}>
                  <Tag className="w-3.5 h-3.5 mr-1" /> Discount
                </Button>
              </>
            )}
            {parseFloat(bill.paid_amount) > 0 && (
              <Button size="sm" variant="ghost" onClick={() => openBillHistory(bill)}>Payments</Button>
            )}
          </Div>
        );
      },
    },
    {
      accessorKey: 'frequency',
      header: 'Frequency',
    },
    {
      accessorKey: 'bill_month',
      header: 'Month / Year',
      cell: ({ row }) => row.original.bill_month ?? '—',
    },
    {
      accessorKey: 'due_date',
      header: 'Due Date',
      cell: ({ row }) => row.original.due_date ?? '—',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={FEE_BILL_STATUS_COLORS[row.original.status] ?? 'default'}>{row.original.status}</Badge>
      ),
    },
    {
      accessorKey: 'total_amount',
      header: 'Total',
      cell: ({ row }) => `₹${parseFloat(row.original.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      accessorKey: 'late_fine_amount',
      header: 'Late Fine',
      cell: ({ row }) => `₹${parseFloat(row.original.late_fine_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      accessorKey: 'paid_amount',
      header: 'Paid',
      cell: ({ row }) => `₹${parseFloat(row.original.paid_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      accessorKey: 'discount_amount',
      header: 'Discount',
      cell: ({ row }) => `₹${parseFloat(row.original.discount_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
    {
      id: 'due',
      header: 'Due',
      cell: ({ row }) => {
        const due = billBalanceDue(row.original);
        return (
          <P className={due > 0 ? 'font-semibold text-destructive' : 'text-muted-foreground'}>
            ₹{due.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </P>
        );
      },
    },
  ], [openBillHistory, openBillDiscount, openPayBillModal]);

  // Monthly dues columns
  const monthlyDuesColumns = useMemo<ColumnDef<MonthlyDueRow>[]>(() => [
    {
      accessorKey: 'admission_number',
      header: 'Reg ID',
      cell: ({ row }) => row.original.admission_number ?? '—',
    },
    {
      accessorKey: 'student_name',
      header: 'Student Name',
      meta: { primary: true },
    },
    {
      accessorKey: 'father_name',
      header: 'Father Name',
      cell: ({ row }) => row.original.father_name ?? '—',
    },
    {
      accessorKey: 'phone',
      header: 'Phone Number',
      cell: ({ row }) => row.original.phone ?? '—',
    },
    {
      id: 'monthLabel',
      header: 'Month Name',
      cell: () => monthValueToLabel(monthlyFilter.month),
    },
    {
      accessorKey: 'due_amount',
      header: 'Due Amount',
      cell: ({ row }) => {
        const amount = parseFloat(row.original.due_amount);
        return (
          <P className={amount > 0 ? 'font-semibold text-destructive' : 'text-muted-foreground'}>
            ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </P>
        );
      },
    },
    {
      id: 'payAction',
      header: 'Pay Now',
      cell: ({ row }) => {
        const amount = parseFloat(row.original.due_amount);
        return amount > 0 ? (
          <Button permission={PERMISSIONS.fees.approve} size="sm" onClick={() => openPayDueModal(row.original as any)}>
            <CreditCard className="w-3.5 h-3.5 mr-1" /> Pay
          </Button>
        ) : null;
      },
    },
  ], [monthlyFilter.month, openPayDueModal]);

  // Structure columns
  const structureColumns = useMemo<ColumnDef<StructureRow>[]>(() => [
    {
      id: 'index',
      header: '#',
      cell: ({ row }) => row.index + 1,
    },
    {
      accessorKey: 'fee_type_name',
      header: 'Fee Type',
      meta: { primary: true },
    },
    {
      accessorKey: 'frequency',
      header: 'Frequency',
    },
    {
      id: 'months',
      header: 'Months / Schedule',
      cell: ({ row }) => row.original.frequency === 'Monthly' ? (row.original.applicable_months?.join(', ') || '—') : 'One-time',
    },
    {
      accessorKey: 'amount',
      header: 'Amount (₹)',
      cell: ({ row }) => `₹${parseFloat(row.original.amount ?? '0').toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    },
  ], []);

  return (
    <PageCol>
      <PageHeader title="Fee Payments" subtitle="Student payments, bulk operations, and demand receipts" />
      <Tabs options={FEE_PAYMENTS_TABS} value={tab} onChange={(v) => setTab(v as typeof tab)} />

      {/* ─── Student Payment ──────────────────────────────────────────────── */}
      {tab === 'student' && (
        <Div type="col" gap="lg">
          <FormCard title="Search Class Fee Payment">
            <Div type="grid" cols={1} gap="md" className="sm:grid-cols-3">
              <SessionPicker
                years={academicYears}
                value={studentFilter.academic_year_id}
                onChange={handleSessionChange}
              >
                <FormField label="Session" required>
                  <ResponsiveSelect value={studentFilter.academic_year_id}
                    onChange={e => handleSessionChange(e.target.value)}
                    customPlaceholder="Select Session"
                    options={(academicYears as any[]).map(y => ({ value: y.id, label: `${y.name ?? y.year_name}${y.is_current ? ' (Current)' : ''}` }))}
                  />
                </FormField>
              </SessionPicker>
              <FormField label="Class" required>
                <ResponsiveSelect value={studentFilter.class_id}
                  onChange={e => handleClassChange(e.target.value)}
                  customPlaceholder="Select Class"
                  options={(classes as any[]).map(c => ({ value: c.id, label: c.name ?? c.class_name }))}
                />
              </FormField>
              <FormField label="Student" required>
                <ResponsiveSelect value={selectedStudentId}
                  disabled={!studentFilter.class_id || loadingClassStudents}
                  onChange={e => handleStudentChange(e.target.value, studentFilter.academic_year_id, regularPlanId, studentFilter.class_id)}
                  customPlaceholder={loadingClassStudents ? 'Loading students…' : studentFilter.class_id ? `Select Student (${classStudents.length})` : 'Select class first'}
                  options={classStudents.map(s => ({ value: s.id, label: `${s.first_name}${s.last_name ? ` ${s.last_name}` : ''} [${s.admission_number}]` }))}
                />
              </FormField>
            </Div>
          </FormCard>

          {(loadingStudentBills || loadingStudentStructure) && (
            <Div type="row" justify="center" padding="py-10"><Spinner /></Div>
          )}

          {selectedStudent && !loadingStudentBills && (() => {
            const father = studentParents.find(p => p.relation === 'FATHER') ?? studentParents[0] ?? null;
            return (
              <SectionCard
                title={<>{selectedStudent.first_name}{selectedStudent.last_name ? ` ${selectedStudent.last_name}` : ''}</>}
                subtitle={father ? `Father: ${father.first_name}${father.last_name ? ` ${father.last_name}` : ''}` : undefined}
              >
                <Div type="grid" cols={2} className="gap-px bg-border/30 sm:grid-cols-3 lg:grid-cols-6">
                  {([
                    { icon: Hash,     label: 'Reg ID',  value: selectedStudent.admission_number },
                    { icon: BookOpen, label: 'Roll No', value: selectedStudent.roll_number ?? 'N/A' },
                    { icon: Phone,    label: 'Phone',   value: selectedStudent.phone_number ?? father?.phone_number ?? 'N/A' },
                    { icon: Mail,     label: 'Email',   value: selectedStudent.email ?? father?.email ?? 'N/A' },
                    { icon: User,     label: 'Gender',  value: selectedStudent.gender ?? 'N/A' },
                    { icon: BookOpen, label: 'Status',  value: selectedStudent.status },
                  ] as const).map(({ icon: Icon, label, value }) => (
                    <Div key={label} type="row" align="center" gap="sm" className="bg-card px-4 py-3">
                      <Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <Div className="min-w-0">
                        <P size="xs" className="uppercase tracking-wide">{label}</P>
                        <P size="xs" color="default" weight="medium" className="truncate">{value}</P>
                      </Div>
                    </Div>
                  ))}
                </Div>
              </SectionCard>
            );
          })()}

          {selectedStudent && !loadingStudentStructure && studentStructure.length > 0 && (
            <SectionCard
              title={`${(classes as any[]).find(c => c.id === studentFilter.class_id)?.name ?? (classes as any[]).find(c => c.id === studentFilter.class_id)?.class_name ?? ''} Class Fee Structure`}
              subtitle={`${studentStructure.length} fee types`}
            >
              <DataTable
                columns={structureColumns}
                data={studentStructure.map(s => ({
                  ...s,
                  applicable_months: s.applicable_months ?? undefined,
                  amount: s.amount ?? undefined,
                  structure_id: s.structure_id ?? undefined,
                  is_enabled: s.is_enabled ?? undefined,
                }))}
                emptyText="No fee structure found"
              />
            </SectionCard>
          )}

          {selectedStudent && !loadingStudentBills && (studentBills.length > 0 || studentStructure.length > 0) && (
            <SectionCard
              title={<>{selectedStudent.first_name}{selectedStudent.last_name ? ` ${selectedStudent.last_name}` : ''} — Fee Payment Details</>}
              subtitle={<>
                {studentBills.length} bill{studentBills.length !== 1 ? 's' : ''} ·{' '}Total due:{' '}
                <Span color="danger" className="font-medium">
                  ₹{studentBills.reduce((sum, b) => sum + billBalanceDue(b), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </Span>
              </>}
              actions={<>
                {studentStructure.length > 0 && (
                  <Button size="sm" variant="outline"
                    permission={PERMISSIONS.fees.create}
                    onClick={() => generateStudentBills(
                      { student_id: selectedStudent.id, academic_year_id: studentFilter.academic_year_id, fee_plan_id: regularPlanId, class_id: studentFilter.class_id },
                      () => fetchStudentData(selectedStudent, studentFilter.academic_year_id, regularPlanId, studentFilter.class_id),
                    )}
                    disabled={generatingBills || !regularPlanId}
                  >
                    {generatingBills ? <Spinner /> : <><Zap className="w-3.5 h-3.5 mr-1" />Generate Bills</>}
                  </Button>
                )}
                <Button permission={PERMISSIONS.fees.create} size="sm" variant="outline" onClick={openAddFeeModal}>
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Fee
                </Button>
              </>}
            >
              {studentBills.length === 0 ? (
                <Div type="col" align="center" center gap="sm" padding="p-8">
                  <Zap className="w-7 h-7 text-primary/50" />
                  <P color="default" weight="medium">No bills generated yet</P>
                  <P size="xs">Fee structure is configured. Click "Generate Bills" above to create them.</P>
                </Div>
              ) : (
                <DataTable
                  columns={billColumns}
                  data={studentBills.map(b => ({
                    ...b,
                    bill_month: b.bill_month ?? undefined,
                    due_date: b.due_date ?? undefined,
                  }))}
                  emptyText="No bills found"
                />
              )}
            </SectionCard>
          )}

          {selectedStudent && !loadingStudentBills && studentBills.length === 0 && studentStructure.length === 0 && (
            <Div variant="card-dashed">
              <P>No fee structure configured for this class. Go to Fee Setup → Class Fee Structure first.</P>
            </Div>
          )}

          {!selectedStudent && !loadingClassStudents && studentFilter.class_id && (
            <Div variant="card-dashed">
              <P>Select a student from the dropdown above to view their fee details.</P>
            </Div>
          )}
        </Div>
      )}

      {/* ─── Monthly Payment ──────────────────────────────────────────────── */}
      {tab === 'monthly' && (
        <Div type="col" gap="lg">
          <FormCard title="Monthly Dues by Class">
            <Div type="grid" cols={1} gap="md" className="sm:grid-cols-3">
              <SessionPicker
                years={academicYears}
                value={monthlyFilter.academic_year_id}
                onChange={id => setMonthlyFilter(f => ({ ...f, academic_year_id: id }))}
              >
                <FormField label="Academic Year" required>
                  <ResponsiveSelect value={monthlyFilter.academic_year_id} onChange={e => setMonthlyFilter(f => ({ ...f, academic_year_id: e.target.value }))}
                    customPlaceholder="Select Academic Year"
                    options={(academicYears as any[]).map(y => ({ value: y.id, label: `${y.name ?? y.year_name}${y.is_current ? ' (Current)' : ''}` }))}
                  />
                </FormField>
              </SessionPicker>
              <FormField label="Class" required>
                <ResponsiveSelect value={monthlyFilter.class_id} onChange={e => setMonthlyFilter(f => ({ ...f, class_id: e.target.value }))}
                  customPlaceholder="Select Class"
                  options={(classes as any[]).map(c => ({ value: c.id, label: c.name ?? c.class_name }))}
                />
              </FormField>
              <FormField label="Month" required>
                <ResponsiveSelect value={monthlyFilter.month} onChange={e => setMonthlyFilter(f => ({ ...f, month: e.target.value }))}
                  customPlaceholder="Select Month"
                  options={buildMonthYearOpts(monthlyFilter.academic_year_id, academicYears as any[]).map(o => ({ value: o.value, label: o.label }))}
                />
              </FormField>
            </Div>
            <Div type="row" justify="end" padding="mt-4">
              <Button
                onClick={() => fetchMonthlyDues(monthlyFilter)}
                disabled={!monthlyFilter.academic_year_id || !monthlyFilter.class_id || !monthlyFilter.month || loadingMonthlyDues}
              >
                {loadingMonthlyDues ? <Spinner /> : <><Users size={14} className="mr-1" />Load Dues</>}
              </Button>
            </Div>
          </FormCard>

          {loadingMonthlyDues && <Div type="row" justify="center" padding="py-12"><Spinner /></Div>}

          {!loadingMonthlyDues && monthlyDues.length > 0 && (
            <SectionCard
              title={`${monthValueToLabel(monthlyFilter.month)} ${(classes as any[]).find(c => c.id === monthlyFilter.class_id)?.name ?? (classes as any[]).find(c => c.id === monthlyFilter.class_id)?.class_name ?? ''} Class Fee Payment Details`}
              subtitle={`${monthlyDues.length} student${monthlyDues.length !== 1 ? 's' : ''} · ${(academicYears as any[]).find(y => y.id === monthlyFilter.academic_year_id)?.name ?? ''}`}
            >
              <DataTable
                columns={monthlyDuesColumns}
                data={monthlyDues.map(m => ({
                  ...m,
                  admission_number: m.admission_number ?? undefined,
                  father_name: m.father_name ?? undefined,
                  phone: m.phone ?? undefined,
                  roll_no: m.roll_no ?? undefined,
                }))}
                emptyText="No dues found"
              />
            </SectionCard>
          )}

          {!loadingMonthlyDues && monthlyDues.length === 0 && monthlyFilter.month && (
            <Div variant="card-dashed">
              <P>No dues found for the selected class and month.</P>
            </Div>
          )}
        </Div>
      )}

      {/* ─── Create Bill ──────────────────────────────────────────────────── */}
      {tab === 'create' && (
        <FormCard title={createScope === 'class' ? 'Generate Bills for a Class' : 'Create Manual Fee Bill'}>
          <SegmentedControl
            ariaLabel="Bill for"
            className="mb-4 w-full sm:w-80"
            value={createScope}
            onChange={setCreateScope}
            options={[
              { value: 'student', label: 'One student' },
              { value: 'class', label: 'Whole class' },
            ]}
          />
          {createScope === 'class' && (
            <P size="xs" className="mb-4">
              Bills every active student in the class using the amount set for this fee type in the Class Fee Structure. A transport fee bills only the students on a route, at that route's amount. Students already billed for the same fee and month are skipped.
            </P>
          )}
          <Div type="grid" cols={1} gap="md" className="sm:grid-cols-2">
            <SessionPicker
              years={academicYears}
              value={createForm.academic_year_id}
              onChange={handleCreateSessionChange}
            >
              <FormField label="Academic Year" required>
                <ResponsiveSelect value={createForm.academic_year_id}
                  onChange={e => handleCreateSessionChange(e.target.value)}
                  customPlaceholder="Select Academic Year"
                  options={(academicYears as any[]).map(y => ({ value: y.id, label: `${y.name ?? y.year_name}${y.is_current ? ' (Current)' : ''}` }))}
                />
              </FormField>
            </SessionPicker>
            <FormField label="Class" required>
              <ResponsiveSelect value={createClassId} disabled={!createForm.academic_year_id}
                onChange={e => handleCreateClassChange(e.target.value, createForm.academic_year_id)}
                customPlaceholder="Select Class"
                options={(classes as any[]).map(c => ({ value: c.id, label: c.name ?? c.class_name }))}
              />
            </FormField>
            {createScope === 'student' && (
            <FormField label="Student" required>
              <ResponsiveSelect value={createForm.student_id} disabled={!createClassId || loadingCreateStudents}
                onChange={e => setCreateForm(f => ({ ...f, student_id: e.target.value }))}
                customPlaceholder={loadingCreateStudents ? 'Loading…' : createClassId ? `Select Student (${createStudents.length})` : 'Select class first'}
                options={createStudents.map(s => ({ value: s.id, label: `${s.first_name}${s.last_name ? ` ${s.last_name}` : ''} [${s.admission_number}]` }))}
              />
            </FormField>
            )}
            <FormField label="Fee Type" required>
              <ResponsiveSelect value={createForm.fee_type_id} onChange={e => setCreateForm(f => ({ ...f, fee_type_id: e.target.value }))}
                customPlaceholder="Select Fee Type"
                options={allFeeTypes.map(t => ({ value: t.id, label: t.name }))}
              />
            </FormField>
            <FormField label="Fee Plan" required={createScope === 'class'}>
              <ResponsiveSelect value={createForm.fee_plan_id} onChange={e => setCreateForm(f => ({ ...f, fee_plan_id: e.target.value }))}
                customPlaceholder={createScope === 'class' ? 'Regular plan' : 'No specific plan'}
                options={feePlans.map(p => ({ value: p.id, label: p.name }))}
              />
            </FormField>
            {createScope === 'student' && (
            <FormField label="Amount (₹)" required>
              <Input type="number" value={createForm.total_amount} onChange={e => setCreateForm(f => ({ ...f, total_amount: e.target.value }))} placeholder="0.00" min="0" step="0.01" />
            </FormField>
            )}
            <FormField label="Bill Month">
              <ResponsiveSelect value={createForm.bill_month} disabled={!createForm.academic_year_id}
                onChange={e => setCreateForm(f => ({ ...f, bill_month: e.target.value }))}
                customPlaceholder="One-time / No month"
                options={buildMonthYearOpts(createForm.academic_year_id, academicYears as any[]).map(o => ({ value: o.value, label: o.label }))}
              />
            </FormField>
            <FormField label="Due Date">
              <Input type="date" value={createForm.due_date} onChange={e => setCreateForm(f => ({ ...f, due_date: e.target.value }))} />
            </FormField>
          </Div>
          <Div type="row" justify="end" padding="mt-5">
            {createScope === 'class' ? (
              <Button
                onClick={handleGenerateClassBills}
                disabled={!createForm.academic_year_id || !createClassId || !createForm.fee_type_id}
              >
                <Zap className="w-3.5 h-3.5 mr-1" /> Generate for Class
              </Button>
            ) : (
              <Button
                onClick={handleCreateBill}
                disabled={!createForm.student_id || !createForm.academic_year_id || !createForm.fee_type_id || !createForm.total_amount}
              >
                <FilePlus className="w-3.5 h-3.5 mr-1" /> Create Bill
              </Button>
            )}
          </Div>
        </FormCard>
      )}

      {/* ─── Structure View ───────────────────────────────────────────────── */}
      {tab === 'structure' && (
        <Div type="col" gap="lg">
          <FormCard title="View Class Fee Structure">
            <Div type="grid" cols={1} gap="md" className="sm:grid-cols-3">
              <SessionPicker
                years={academicYears}
                value={structFilter.academic_year_id}
                onChange={id => setStructFilter(f => ({ ...f, academic_year_id: id }))}
              >
                <FormField label="Academic Year" required>
                  <ResponsiveSelect value={structFilter.academic_year_id} onChange={e => setStructFilter(f => ({ ...f, academic_year_id: e.target.value }))}
                    customPlaceholder="Select Academic Year"
                    options={(academicYears as any[]).map(y => ({ value: y.id, label: `${y.name ?? y.year_name}${y.is_current ? ' (Current)' : ''}` }))}
                  />
                </FormField>
              </SessionPicker>
              <FormField label="Fee Plan" required>
                <ResponsiveSelect value={structFilter.fee_plan_id} onChange={e => setStructFilter(f => ({ ...f, fee_plan_id: e.target.value }))}
                  customPlaceholder="Select Fee Plan"
                  options={feePlans.map(p => ({ value: p.id, label: p.name }))}
                />
              </FormField>
              <FormField label="Class" required>
                <ResponsiveSelect value={structFilter.class_id} onChange={e => setStructFilter(f => ({ ...f, class_id: e.target.value }))}
                  customPlaceholder="Select Class"
                  options={(classes as any[]).map(c => ({ value: c.id, label: c.name ?? c.class_name }))}
                />
              </FormField>
            </Div>
            <Div type="row" justify="end" padding="mt-4">
              <Button
                onClick={() => fetchStructureView(structFilter)}
                disabled={!structFilter.academic_year_id || !structFilter.fee_plan_id || !structFilter.class_id || loadingStructureView}
              >
                {loadingStructureView ? <Spinner /> : <><LayoutGrid size={14} className="mr-1" />View Structure</>}
              </Button>
            </Div>
          </FormCard>

          {loadingStructureView && <Div type="row" justify="center" padding="py-12"><Spinner /></Div>}

          {!loadingStructureView && structureView.length > 0 && (
            <SectionCard
              title="Fee Structure"
              subtitle={`${structureView.length} fee type${structureView.length !== 1 ? 's' : ''} · Total ₹${structureView.reduce((sum, s) => sum + parseFloat(s.amount ?? '0'), 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
            >
              <DataTable
                columns={structureColumns}
                data={structureView.map(s => ({
                  ...s,
                  applicable_months: s.applicable_months ?? undefined,
                  amount: s.amount ?? undefined,
                  structure_id: s.structure_id ?? undefined,
                  is_enabled: s.is_enabled ?? undefined,
                }))}
                emptyText="No fee structure found"
              />
            </SectionCard>
          )}

          {!loadingStructureView && structureView.length === 0 && structFilter.class_id && (
            <Div variant="card-dashed">
              <P>No fee structure found for this class. Configure it in Fee Setup → Class Fee Structure.</P>
            </Div>
          )}
        </Div>
      )}

      {/* ─── Demand Receipt ───────────────────────────────────────────────── */}
      {tab === 'receipt' && (
        <Div type="col" gap="lg">
          <FormCard title="Generate Demand Receipts">
            <Div type="grid" cols={1} gap="md" className="sm:grid-cols-2">
              <SessionPicker
                years={academicYears}
                value={receiptFilter.academic_year_id}
                onChange={id => setReceiptFilter(f => ({ ...f, academic_year_id: id }))}
              >
                <FormField label="Academic Year" required>
                  <ResponsiveSelect value={receiptFilter.academic_year_id} onChange={e => setReceiptFilter(f => ({ ...f, academic_year_id: e.target.value }))}
                    customPlaceholder="Select Academic Year"
                    options={(academicYears as any[]).map(y => ({ value: y.id, label: `${y.name ?? y.year_name}${y.is_current ? ' (Current)' : ''}` }))}
                  />
                </FormField>
              </SessionPicker>
              <FormField label="Class" required>
                <ResponsiveSelect value={receiptFilter.class_id} onChange={e => setReceiptFilter(f => ({ ...f, class_id: e.target.value }))}
                  customPlaceholder="Select Class"
                  options={(classes as any[]).map(c => ({ value: c.id, label: c.name ?? c.class_name }))}
                />
              </FormField>
              <FormField label="Month From" required>
                <Input type="month" value={receiptFilter.month_from} onChange={e => setReceiptFilter(f => ({ ...f, month_from: e.target.value }))} />
              </FormField>
              <FormField label="Month To" required error={receiptRangeReversed ? "Month To cannot be before Month From" : undefined}>
                <Input type="month" value={receiptFilter.month_to} onChange={e => setReceiptFilter(f => ({ ...f, month_to: e.target.value }))} />
              </FormField>
            </Div>
            <Div type="row" justify="end" gap="sm" padding="mt-4">
              {demandReceipts.length > 0 && !isNativeApp() && (
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="w-3.5 h-3.5 mr-1" /> Print
                </Button>
              )}
              <Button
                onClick={() => fetchDemandReceipt(receiptFilter)}
                disabled={!receiptFilter.academic_year_id || !receiptFilter.class_id || !receiptFilter.month_from || !receiptFilter.month_to || receiptRangeReversed || loadingDemandReceipt}
              >
                {loadingDemandReceipt ? <Spinner /> : <><FileText size={14} className="mr-1" />Generate</>}
              </Button>
            </Div>
          </FormCard>

          {loadingDemandReceipt && <Div type="row" justify="center" padding="py-12"><Spinner /></Div>}

          {!loadingDemandReceipt && demandReceipts.length > 0 && (
            <Div type="col" gap="sm">
              {demandReceipts.map(s => (
                <SectionCard
                  key={s.student_id}
                  title={s.student_name}
                  subtitle={`Admission: ${s.admission_number ?? '—'} · Roll: ${s.roll_no ?? '—'}${s.father_name ? ` · Father: ${s.father_name}` : ''}`}
                  actions={
                    <Div className="text-right">
                      <P size="xs">Total Due</P>
                      <P size="lg" color="danger" weight="bold">₹{parseFloat(s.total_due).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</P>
                    </Div>
                  }
                >
                  <StackedTable>
                    <thead>
                      <tr className="border-b border-border/40 text-xs text-muted-foreground uppercase tracking-wide bg-muted/10">
                        <th className="px-5 py-2 text-left">Fee</th>
                        <th className="px-5 py-2 text-left">Month</th>
                        <th className="px-5 py-2 text-right">Total</th>
                        <th className="px-5 py-2 text-right">Late Fine</th>
                        <th className="px-5 py-2 text-right">Paid</th>
                        <th className="px-5 py-2 text-right">Due</th>
                        <th className="px-5 py-2 text-left">Due Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.bills.map((b, i) => (
                        <tr key={i} className="border-b border-border/20 hover:bg-muted/10">
                          <td className="px-5 py-2.5 font-medium text-foreground">{b.fee_type_name}</td>
                          <td className="px-5 py-2.5 text-muted-foreground">{b.bill_month ?? '—'}</td>
                          <td className="px-5 py-2.5 text-right text-muted-foreground">₹{b.total_amount}</td>
                          <td className="px-5 py-2.5 text-right text-muted-foreground">₹{b.late_fine_amount}</td>
                          <td className="px-5 py-2.5 text-right text-muted-foreground">₹{b.paid_amount}</td>
                          <td className="px-5 py-2.5 text-right font-semibold text-destructive">₹{b.due_amount}</td>
                          <td className="px-5 py-2.5 text-muted-foreground">{b.due_date ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </StackedTable>
                </SectionCard>
              ))}
            </Div>
          )}
        </Div>
      )}

      {/* ─── Bulk Discount ────────────────────────────────────────────────── */}
      {tab === 'discount' && (
        <Div type="col" gap="lg">
          <WarnBanner>
            Bulk discount is irreversible. An audit record is created for each affected bill.
            Applied discount cannot be reversed — proceed with caution.
          </WarnBanner>
          <FormCard title="Apply Bulk Discount">
            <Div type="grid" cols={1} gap="md" className="sm:grid-cols-2">
              <SessionPicker
                years={academicYears}
                value={discountForm.academic_year_id}
                onChange={id => setDiscountForm(f => ({ ...f, academic_year_id: id }))}
              >
                <FormField label="Academic Year" required>
                  <ResponsiveSelect value={discountForm.academic_year_id} onChange={e => setDiscountForm(f => ({ ...f, academic_year_id: e.target.value }))}
                    customPlaceholder="Select Academic Year"
                    options={(academicYears as any[]).map(y => ({ value: y.id, label: `${y.name ?? y.year_name}${y.is_current ? ' (Current)' : ''}` }))}
                  />
                </FormField>
              </SessionPicker>
              <FormField label="Class (leave blank = all classes)">
                <ResponsiveSelect value={discountForm.class_id} onChange={e => setDiscountForm(f => ({ ...f, class_id: e.target.value }))}
                  customPlaceholder="All Classes"
                  options={(classes as any[]).map(c => ({ value: c.id, label: c.name ?? c.class_name }))}
                />
              </FormField>
              <FormField label="Fee Type" required>
                <ResponsiveSelect value={discountForm.fee_type_id} onChange={e => setDiscountForm(f => ({ ...f, fee_type_id: e.target.value }))}
                  customPlaceholder="Select Fee Type"
                  options={allFeeTypes.map(t => ({ value: t.id, label: t.name }))}
                />
              </FormField>
              <FormField label="Discount Amount (₹)" required>
                <Input type="number" value={discountForm.discount_amount} onChange={e => setDiscountForm(f => ({ ...f, discount_amount: e.target.value }))} placeholder="0.00" min="0" step="0.01" />
              </FormField>
              <Div className="sm:col-span-2">
                <FormField label="Reason (for audit trail)">
                  <Input value={discountForm.reason} onChange={e => setDiscountForm(f => ({ ...f, reason: e.target.value }))} placeholder="e.g. Annual scholarship discount" />
                </FormField>
              </Div>
            </Div>
            <Div type="row" justify="end" padding="mt-5">
              <Button
                variant="destructive"
                onClick={() => setConfirmDiscount(true)}
                disabled={!discountForm.academic_year_id || !discountForm.fee_type_id || !discountForm.discount_amount}
              >
                <Tag className="w-3.5 h-3.5 mr-1" /> Apply Bulk Discount
              </Button>
            </Div>
          </FormCard>
        </Div>
      )}

      {/* ─── Bulk Extra ───────────────────────────────────────────────────── */}
      {tab === 'extra' && (
        <Div type="col" gap="lg">
          <WarnBanner>
            Bulk extra creates new fee bills for all matching students. This cannot be undone.
          </WarnBanner>
          <FormCard title="Apply Bulk Extra Payment">
            <Div type="grid" cols={1} gap="md" className="sm:grid-cols-2">
              <SessionPicker
                years={academicYears}
                value={extraForm.academic_year_id}
                onChange={id => setExtraForm(f => ({ ...f, academic_year_id: id }))}
              >
                <FormField label="Academic Year" required>
                  <ResponsiveSelect value={extraForm.academic_year_id} onChange={e => setExtraForm(f => ({ ...f, academic_year_id: e.target.value }))}
                    customPlaceholder="Select Academic Year"
                    options={(academicYears as any[]).map(y => ({ value: y.id, label: `${y.name ?? y.year_name}${y.is_current ? ' (Current)' : ''}` }))}
                  />
                </FormField>
              </SessionPicker>
              <FormField label="Class (leave blank = all classes)">
                <ResponsiveSelect value={extraForm.class_id} onChange={e => setExtraForm(f => ({ ...f, class_id: e.target.value }))}
                  customPlaceholder="All Classes"
                  options={(classes as any[]).map(c => ({ value: c.id, label: c.name ?? c.class_name }))}
                />
              </FormField>
              <FormField label="Fee Type" required>
                <ResponsiveSelect value={extraForm.fee_type_id} onChange={e => setExtraForm(f => ({ ...f, fee_type_id: e.target.value }))}
                  customPlaceholder="Select Fee Type"
                  options={allFeeTypes.map(t => ({ value: t.id, label: t.name }))}
                />
              </FormField>
              <FormField label="Amount (₹)" required>
                <Input type="number" value={extraForm.amount} onChange={e => setExtraForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" min="0" step="0.01" />
              </FormField>
              <FormField label="Bill Month">
                <Input value={extraForm.bill_month} onChange={e => setExtraForm(f => ({ ...f, bill_month: e.target.value }))} placeholder="e.g. 2026-04" />
              </FormField>
              <FormField label="Reason (optional)">
                <Input value={extraForm.notes} onChange={e => setExtraForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional reason" />
              </FormField>
            </Div>
            <Div type="row" justify="end" padding="mt-5">
              <Button
                variant="destructive"
                onClick={() => setConfirmExtra(true)}
                disabled={!extraForm.academic_year_id || !extraForm.fee_type_id || !extraForm.amount}
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Apply Bulk Extra
              </Button>
            </Div>
          </FormCard>
        </Div>
      )}

      {/* ─── Pay Bill Modal ───────────────────────────────────────────────── */}
      {isMobile && (
        <FeePaymentSheet
          isOpen={!!payingBill || !!payingDue}
          onClose={closePayModal}
          heading={payingBill?.fee_type_name ?? payingDue?.student_name ?? ''}
          detail={
            payingBill
              ? `${payingBill.bill_month ?? 'One-time'} · Status: ${payingBill.status}`
              : `Month: ${payingDue?.month ?? ''} · Due: ₹${payingDue?.due_amount ?? '0'}`
          }
          form={payForm}
          onChange={(patch) => setPayForm((f) => ({ ...f, ...patch }))}
          accounts={financeAccounts}
          paymentModes={PAYMENT_MODES}
          totalAmount={payingBill ? billPayable(payingBill) : parseFloat(payingDue?.due_amount ?? '0')}
          balanceDue={payingBill ? billBalanceDue(payingBill) : parseFloat(payingDue?.due_amount ?? '0')}
          onSubmit={payingBill ? handlePayBill : handleMonthlyPay}
        />
      )}
      {!isMobile && (
      <ResponsiveModalContainer isOpen={!!payingBill || !!payingDue} onClose={closePayModal} title="Cash / Offline Payment Details">
        <Div className="px-4 py-4">
          <Div type="col" gap="md">
            {payingBill && (
              <Div className="rounded-lg border border-border/50 bg-muted/20 px-4 py-3">
                <P color="default" weight="medium">{payingBill.fee_type_name}</P>
                <P size="xs">{payingBill.bill_month ?? 'One-time'} · Status: {payingBill.status}</P>
              </Div>
            )}
            {payingDue && (
              <Div className="rounded-lg border border-border/50 bg-muted/20 px-4 py-3">
                <P color="default" weight="medium">{payingDue.student_name}</P>
                <P size="xs">Month: {payingDue.month} · Due: ₹{payingDue.due_amount}</P>
              </Div>
            )}
            <FormField label="Select Finance Account">
              <ResponsiveSelect value={payForm.to_account_id ?? ''} onChange={e => setPayForm(f => ({ ...f, to_account_id: e.target.value || undefined }))}
                customPlaceholder="No account (offline record only)"
                options={financeAccounts.map(a => ({ value: a.id, label: `${a.name} (${a.account_type})` }))}
              />
            </FormField>
            <FormField label="Paying Now Amount" required>
              <Input type="number" value={payForm.amount || ''} onChange={e => setPayForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} min="0" step="0.01" placeholder="0.00" />
            </FormField>
            <FormField label="Payment Mode" required>
              <ResponsiveSelect value={payForm.payment_mode} onChange={e => setPayForm(f => ({ ...f, payment_mode: e.target.value as PaymentMode }))}
                options={PAYMENT_MODES.map(m => ({ value: m, label: m }))}
              />
            </FormField>
            <Div type="grid" cols={2} gap="sm">
              <FormField label="Transaction No">
                <Input value={payForm.transaction_id ?? ''} onChange={e => setPayForm(f => ({ ...f, transaction_id: e.target.value || undefined }))} placeholder="UTR / Ref No." />
              </FormField>
              <FormField label="Bank Name">
                <Input value={payForm.bank_name ?? ''} onChange={e => setPayForm(f => ({ ...f, bank_name: e.target.value || undefined }))} placeholder="Optional" />
              </FormField>
            </Div>
            <Div type="grid" cols={2} gap="sm">
              <FormField label="Payment Date" required>
                <Input type="date" value={payForm.payment_date} onChange={e => setPayForm(f => ({ ...f, payment_date: e.target.value }))} />
              </FormField>
              <FormField label="Remarks">
                <Input value={payForm.remarks ?? ''} onChange={e => setPayForm(f => ({ ...f, remarks: e.target.value || undefined }))} placeholder="Optional" />
              </FormField>
            </Div>
            <Div type="grid" cols={3} gap="sm" className="rounded-lg bg-muted/20 border border-border/40 px-4 py-3">
              <Div type="col">
                <P size="xs">Total</P>
                <P color="default" weight="semibold">
                  ₹{(payingBill ? billPayable(payingBill) : parseFloat(payingDue?.due_amount ?? '0')).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </P>
              </Div>
              <Div type="col">
                <P size="xs">Paying</P>
                <P color="primary" weight="semibold">₹{(payForm.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</P>
              </Div>
              <Div type="col">
                <P size="xs">Remaining Due</P>
                <P weight="semibold" className={Math.max(0, (payingBill ? billBalanceDue(payingBill) : parseFloat(payingDue?.due_amount ?? '0')) - (payForm.amount || 0)) > 0 ? 'text-destructive' : 'text-success'}>
                  ₹{Math.max(0, (payingBill ? billBalanceDue(payingBill) : parseFloat(payingDue?.due_amount ?? '0')) - (payForm.amount || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </P>
              </Div>
            </Div>
          </Div>
        </Div>
        <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
          <Button variant="secondary" onClick={closePayModal}>Cancel</Button>
          <Button onClick={payingBill ? handlePayBill : handleMonthlyPay} disabled={!payForm.amount || !payForm.payment_date}>
            <CreditCard className="w-3.5 h-3.5 mr-1" /> Record Payment
          </Button>
        </Div>
      </ResponsiveModalContainer>
      )}

      {/* ─── Payment History Modal ────────────────────────────────────────── */}
      <ResponsiveModalContainer isOpen={!!historyBill} onClose={closeBillHistory} title={`Payments — ${historyBill?.fee_type_name ?? ''}`}>
        <Div type="col" gap="sm" className="px-4 py-4">
          {loadingBillPayments ? (
            <Div type="row" justify="center" padding="py-6"><Spinner /></Div>
          ) : billPayments.length === 0 ? (
            <P>No payments recorded.</P>
          ) : billPayments.map(payment => (
            <Div key={payment.id} type="row" justify="between" align="center" gap="sm" className="rounded-lg border border-border/50 px-4 py-3">
              <Div className="min-w-0">
                <P color="default" weight="semibold">₹{parseFloat(payment.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</P>
                <P size="xs">
                  {[new Date(payment.payment_date).toLocaleDateString('en-IN', { dateStyle: 'medium' }), payment.payment_mode, payment.transaction_id, payment.remarks]
                    .filter(Boolean)
                    .join(' · ')}
                </P>
              </Div>
              <Button permission={PERMISSIONS.fees.approve} size="sm" variant="ghost" className="text-destructive" onClick={() => reversePayment(payment)}>
                Reverse
              </Button>
            </Div>
          ))}
        </Div>
      </ResponsiveModalContainer>

      {/* ─── Bill Discount Modal ──────────────────────────────────────────── */}
      <ResponsiveModalContainer isOpen={!!discountBill} onClose={closeBillDiscount} title="Give Discount">
        <Div type="col" gap="md" className="px-4 py-4">
          {discountBill && (
            <Div className="rounded-lg border border-border/50 bg-muted/20 px-4 py-3">
              <P color="default" weight="medium">{discountBill.fee_type_name}</P>
              <P size="xs">
                {discountBill.bill_month ? monthValueToLabel(discountBill.bill_month) : 'One-time'} · Due ₹{billBalanceDue(discountBill).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </P>
            </Div>
          )}
          <FormField label="Discount Amount (₹)" required>
            <Input type="number" min="0" step="0.01" placeholder="0.00" value={billDiscountForm.amount}
              onChange={e => setBillDiscountForm(f => ({ ...f, amount: e.target.value }))} />
          </FormField>
          <FormField label="Reason">
            <Input maxLength={500} placeholder="e.g. Sibling discount, late fee waived" value={billDiscountForm.reason}
              onChange={e => setBillDiscountForm(f => ({ ...f, reason: e.target.value }))} />
          </FormField>
          <P size="xs">A discount cannot be taken back once given.</P>
        </Div>
        <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
          <Button variant="secondary" onClick={closeBillDiscount}>Cancel</Button>
          <Button onClick={handleBillDiscount} disabled={!billDiscountForm.amount}>Apply Discount</Button>
        </Div>
      </ResponsiveModalContainer>

      {/* ─── Add Additional Fee Modal ─────────────────────────────────────── */}
      <ResponsiveModalContainer isOpen={!!(addFeeModal && selectedStudent)} onClose={() => setAddFeeModal(false)} title="Add Additional Fee">
        <Div className="px-4 py-4">
          <Div type="col" gap="md">
            {selectedStudent && (
              <Div className="rounded-lg border border-border/50 bg-muted/20 px-4 py-3">
                <P color="default" weight="medium">{selectedStudent.first_name}{selectedStudent.last_name ? ` ${selectedStudent.last_name}` : ''}</P>
                <P size="xs">Admission: {selectedStudent.admission_number}</P>
              </Div>
            )}
            <FormField label="Select Fee Type" required>
              <ResponsiveSelect value={addFeeForm.fee_type_id} onChange={e => setAddFeeForm(f => ({ ...f, fee_type_id: e.target.value }))}
                customPlaceholder="Select Fee Type"
                options={allFeeTypes.map(t => ({ value: t.id, label: `${t.name} (${t.frequency})` }))}
              />
            </FormField>
            <FormField label="Month Year">
              <ResponsiveSelect value={addFeeForm.bill_month} onChange={e => setAddFeeForm(f => ({ ...f, bill_month: e.target.value }))}
                customPlaceholder="One-time / No month"
                options={buildMonthYearOpts(studentFilter.academic_year_id, academicYears as any[]).map(o => ({ value: o.value, label: o.label }))}
              />
            </FormField>
            <FormField label="Fee Amount" required>
              <Input type="number" value={addFeeForm.amount} onChange={e => setAddFeeForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" min="0" step="0.01" />
            </FormField>
          </Div>
        </Div>
        <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
          <Button variant="secondary" onClick={() => setAddFeeModal(false)}>Cancel</Button>
          <Button onClick={handleAddFee} disabled={!addFeeForm.fee_type_id || !addFeeForm.amount}>
            <FilePlus className="w-3.5 h-3.5 mr-1" /> Add Fee
          </Button>
        </Div>
      </ResponsiveModalContainer>

      {/* ─── Confirm Bulk Discount ────────────────────────────────────────── */}
      <ResponsiveModalContainer isOpen={confirmDiscount} onClose={() => setConfirmDiscount(false)} title="Confirm Bulk Discount">
        <Div className="px-4 py-4">
          <Div type="row" align="start" gap="sm">
            <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <Div type="col" gap="xs">
              <P color="default" weight="semibold">This action is irreversible.</P>
              <P>
                A discount of <Span color="default" className="font-medium">₹{discountForm.discount_amount}</Span> will be applied
                to all matching fee bills{discountForm.class_id ? '' : ' across all classes'}.
                An audit record will be created per student.
              </P>
            </Div>
          </Div>
        </Div>
        <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
          <Button variant="secondary" onClick={() => setConfirmDiscount(false)}>Cancel</Button>
          <Button variant="destructive" onClick={handleBulkDiscount}>Yes, Apply Discount</Button>
        </Div>
      </ResponsiveModalContainer>

      {/* ─── Confirm Bulk Extra ───────────────────────────────────────────── */}
      <ResponsiveModalContainer isOpen={confirmExtra} onClose={() => setConfirmExtra(false)} title="Confirm Bulk Extra Payment">
        <Div className="px-4 py-4">
          <Div type="row" align="start" gap="sm">
            <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <Div type="col" gap="xs">
              <P color="default" weight="semibold">This action is irreversible.</P>
              <P>
                New fee bills of <Span color="default" className="font-medium">₹{extraForm.amount}</Span> will be created
                for all matching students{extraForm.class_id ? '' : ' across all classes'}.
                This cannot be undone.
              </P>
            </Div>
          </Div>
        </Div>
        <Div type="row" className="flex justify-end gap-2 px-4 py-3 border-t border-border/30">
          <Button variant="secondary" onClick={() => setConfirmExtra(false)}>Cancel</Button>
          <Button variant="destructive" onClick={handleBulkExtra}>Yes, Create Bills</Button>
        </Div>
      </ResponsiveModalContainer>
    </PageCol>
  );
}
