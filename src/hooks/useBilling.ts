'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  InvoicesService,
  type InvoiceFilters,
  type CreateInvoicePayload,
  type CreateOneTimeChargePayload,
  type ExtraLineItemInput,
} from '@/services/invoices.service';
import { SubscriptionsService } from '@/services/subscriptions.service';
import { PaymentsService } from '@/services/payments.service';
import type { Invoice, InvoiceSchedule, InvoiceWithLineItems, PaginationMeta, Subscription, OneTimeCharge, OneTimeChargeType, InvoicePayment } from '@/types';
import { confirmAction, confirmCreate } from '@/components/ui/confirm-dialog';
import { BILLING_PAGE } from '@/constants/invoices.constants';
import { usePlatformAccess } from '@/hooks/usePlatformAccess';

interface GenerateInvoiceFormValues {
  subscription_id: string;
  due_date?: string;
  notes?: string;
}

interface OneTimeChargeFormValues {
  school_id: string;
  charge_type: OneTimeChargeType;
  description?: string;
  amount: number;
  quantity?: number;
  // When set, the charge is added as a line item directly to this existing
  // (not yet final) invoice instead of generating a brand-new one.
  target_invoice_id?: string;
}

const FINAL_STATUSES: Invoice['status'][] = ['PAID', 'VOID'];
const PENDING_REFRESH_MS = 60_000;

export function useBilling(initialFilters: InvoiceFilters = {}) {
  const access = usePlatformAccess();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [filters, setFilters] = useState<InvoiceFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSubscriptions, setActiveSubscriptions] = useState<Subscription[]>([]);
  const [pendingPayments, setPendingPayments] = useState<InvoicePayment[]>([]);
  const [isPendingLoading, setIsPendingLoading] = useState(false);
  const [rejectingPaymentId, setRejectingPaymentId] = useState<string | null>(null);
  const [oneTimeCharges, setOneTimeCharges] = useState<OneTimeCharge[]>([]);
  const [chargesPagination, setChargesPagination] = useState<PaginationMeta | null>(null);
  const [isChargesLoading, setIsChargesLoading] = useState(false);
  const [chargesPage, setChargesPage] = useState(1);

  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [extraItems, setExtraItems] = useState<ExtraLineItemInput[]>([]);
  const [schoolInvoiceOptions, setSchoolInvoiceOptions] = useState<Invoice[]>([]);

  const [viewingInvoice, setViewingInvoice] = useState<InvoiceWithLineItems | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);

  const [schedule, setSchedule] = useState<InvoiceSchedule | null>(null);
  const [scheduleTime, setScheduleTime] = useState('');
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [isRunningSchedule, setIsRunningSchedule] = useState(false);

  const generateForm = useForm<GenerateInvoiceFormValues>({ mode: 'onTouched' });
  const chargeForm = useForm<OneTimeChargeFormValues>({ mode: 'onTouched' });

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await InvoicesService.list(filters);
      setInvoices(result.items);
      setPagination(result.pagination);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load invoices');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const fetchOneTimeCharges = useCallback(async () => {
    setIsChargesLoading(true);
    try {
      const result = await InvoicesService.listOneTimeCharges({ page: chargesPage });
      setOneTimeCharges(result.items);
      setChargesPagination(result.pagination);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load one-time charges');
    } finally {
      setIsChargesLoading(false);
    }
  }, [chargesPage]);

  const fetchActiveSubscriptions = useCallback(async () => {
    try {
      const result = await SubscriptionsService.list({ status: 'ACTIVE', limit: 100 });
      setActiveSubscriptions(result.items);
    } catch {
      // Non-fatal — generate-invoice modal will just show an empty picker
    }
  }, []);

  function addExtraItemRow() {
    setExtraItems((prev) => [...prev, { description: '', amount: 0, quantity: 1 }]);
  }

  function updateExtraItemRow(index: number, patch: Partial<ExtraLineItemInput>) {
    setExtraItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeExtraItemRow(index: number) {
    setExtraItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleGenerateSubmit(values: GenerateInvoiceFormValues) {
    if (!values.subscription_id) {
      toast.error('Select a subscription');
      return;
    }
    const validExtraItems = extraItems.filter((item) => item.description.trim() && item.amount > 0);
    const payload: CreateInvoicePayload = {
      subscription_id: values.subscription_id,
      ...(values.due_date && { due_date: values.due_date }),
      ...(values.notes && { notes: values.notes }),
      ...(validExtraItems.length > 0 && { extra_items: validExtraItems }),
    };
    try {
      if (!(await confirmCreate('this invoice'))) return;
      const invoice = await InvoicesService.create(payload);
      toast.success(`Invoice ${invoice.invoice_number} generated`);
      await fetchInvoices();
      setShowGenerateModal(false);
      generateForm.reset();
      setExtraItems([]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate invoice');
    }
  }

  const fetchSchoolInvoices = useCallback(async (schoolId: string) => {
    if (!schoolId) { setSchoolInvoiceOptions([]); return; }
    try {
      const result = await InvoicesService.list({ school_id: schoolId, limit: 100 });
      setSchoolInvoiceOptions(result.items.filter((inv) => !FINAL_STATUSES.includes(inv.status)));
    } catch {
      setSchoolInvoiceOptions([]);
    }
  }, []);

  useEffect(() => {
    const subscription = chargeForm.watch((value, { name }) => {
      if (name === 'school_id') fetchSchoolInvoices(value.school_id ?? '');
    });
    return () => subscription.unsubscribe();
  }, [chargeForm, fetchSchoolInvoices]);

  async function handleChargeSubmit(values: OneTimeChargeFormValues) {
    if (!(Number(values.amount) > 0)) {
      toast.error('Amount must be more than 0');
      return;
    }
    if (values.quantity !== undefined && !Number.isNaN(values.quantity) && !(Number.isInteger(values.quantity) && values.quantity >= 1)) {
      toast.error('Quantity must be a whole number of 1 or more');
      return;
    }
    try {
      const quantity = values.quantity && values.quantity > 0 ? Number(values.quantity) : 1;
      if (values.target_invoice_id) {
        await InvoicesService.addLineItem(values.target_invoice_id, {
          description: values.description?.trim() || values.charge_type,
          amount: Number(values.amount),
          quantity,
        });
        toast.success('Charge added to invoice');
      } else {
        const payload: CreateOneTimeChargePayload = {
          school_id: values.school_id,
          charge_type: values.charge_type,
          amount: Number(values.amount),
          quantity,
          ...(values.description && { description: values.description }),
        };
        if (!(await confirmCreate('this one-time charge'))) return;
        await InvoicesService.createOneTimeCharge(payload);
        toast.success('One-time charge added');
      }
      await Promise.all([fetchInvoices(), fetchOneTimeCharges()]);
      setShowChargeModal(false);
      chargeForm.reset();
      setSchoolInvoiceOptions([]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add charge');
    }
  }

  const fetchPendingPayments = useCallback(async (quiet = false) => {
    if (!quiet) setIsPendingLoading(true);
    try {
      const result = await PaymentsService.listPending();
      setPendingPayments(result);
    } catch (err: unknown) {
      if (!quiet) toast.error(err instanceof Error ? err.message : 'Failed to load pending payments');
    } finally {
      if (!quiet) setIsPendingLoading(false);
    }
  }, []);

  async function approvePayment(payment: InvoicePayment) {
    if (!payment.invoice_id) return;
    try {
      await PaymentsService.approve(payment.invoice_id, payment.id);
      toast.success('Payment approved');
      await fetchPendingPayments();
      await fetchInvoices();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to approve payment');
    }
  }

  async function rejectPayment(payment: InvoicePayment, reason: string) {
    if (!payment.invoice_id) return;
    try {
      await PaymentsService.reject(payment.invoice_id, payment.id, reason);
      toast.success('Payment rejected');
      setRejectingPaymentId(null);
      await fetchPendingPayments();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to reject payment');
    }
  }

  async function openInvoice(id: string) {
    setIsDetailLoading(true);
    try {
      const invoice = await InvoicesService.getById(id);
      setViewingInvoice(invoice);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load invoice');
    } finally {
      setIsDetailLoading(false);
    }
  }

  function closeInvoice() {
    setViewingInvoice(null);
  }

  function canAddItems(invoice: Pick<Invoice, 'status'>): boolean {
    return !FINAL_STATUSES.includes(invoice.status);
  }

  async function addItemToInvoice(item: ExtraLineItemInput) {
    if (!viewingInvoice) return;
    setIsAddingItem(true);
    try {
      const updated = await InvoicesService.addLineItem(viewingInvoice.id, item);
      setViewingInvoice(updated);
      toast.success('Item added to invoice');
      await fetchInvoices();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add item');
    } finally {
      setIsAddingItem(false);
    }
  }

  const pendingInvoiceIds = useMemo(
    () => new Set(pendingPayments.flatMap((p) => (p.invoice_id ? [p.invoice_id] : []))),
    [pendingPayments],
  );

  function canVoid(invoice: Pick<Invoice, 'status' | 'amount_paid'>): boolean {
    return invoice.status !== 'VOID' && Number(invoice.amount_paid) === 0;
  }

  async function voidInvoice(invoice: Invoice) {
    try {
      await InvoicesService.void(invoice.id);
      toast.success(BILLING_PAGE.void.done(invoice.invoice_number));
      if (viewingInvoice?.id === invoice.id) setViewingInvoice(null);
      await Promise.all([
        fetchInvoices(),
        access.canManageBilling ? fetchOneTimeCharges() : undefined,
        access.canApprovePayments ? fetchPendingPayments() : undefined,
      ]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to void invoice');
    }
  }

  const fetchSchedule = useCallback(async () => {
    try {
      const result = await InvoicesService.getSchedule();
      setSchedule(result);
      setScheduleTime(result.time);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load the invoice schedule');
    }
  }, []);

  async function saveScheduleTime() {
    if (!scheduleTime || scheduleTime === schedule?.time) return;
    setIsSavingSchedule(true);
    try {
      const result = await InvoicesService.updateSchedule(scheduleTime);
      setSchedule(result);
      toast.success(BILLING_PAGE.schedule.saved(result.time));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update the invoice schedule');
    } finally {
      setIsSavingSchedule(false);
    }
  }

  async function runScheduleNow() {
    const confirmed = await confirmAction({
      title: BILLING_PAGE.schedule.runNow,
      description: BILLING_PAGE.schedule.runConfirm,
      confirmLabel: BILLING_PAGE.schedule.runNow,
    });
    if (!confirmed) return;
    setIsRunningSchedule(true);
    try {
      toast.success(await InvoicesService.runSchedule());
      await Promise.all([fetchInvoices(), fetchOneTimeCharges(), fetchSchedule()]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate invoices');
    } finally {
      setIsRunningSchedule(false);
    }
  }

  function updateFilters(next: Partial<InvoiceFilters>) {
    setFilters((prev) => ({ ...prev, ...next, page: next.page ?? 1 }));
  }

  useEffect(() => { if (access.canViewBilling) fetchInvoices(); }, [access.canViewBilling, fetchInvoices]);
  useEffect(() => { if (access.canManageBilling) fetchActiveSubscriptions(); }, [access.canManageBilling, fetchActiveSubscriptions]);
  useEffect(() => { if (access.canApprovePayments) fetchPendingPayments(); }, [access.canApprovePayments, fetchPendingPayments]);
  useEffect(() => { if (access.canManageBilling) fetchOneTimeCharges(); }, [access.canManageBilling, fetchOneTimeCharges]);
  useEffect(() => { if (access.canManageBilling) fetchSchedule(); }, [access.canManageBilling, fetchSchedule]);
  useEffect(() => {
    if (!access.canApprovePayments) return;
    const timer = setInterval(() => fetchPendingPayments(true), PENDING_REFRESH_MS);
    return () => clearInterval(timer);
  }, [access.canApprovePayments, fetchPendingPayments]);

  return {
    access,
    invoices, pagination, filters, isLoading, updateFilters,
    activeSubscriptions,
    pendingPayments, isPendingLoading, approvePayment, rejectPayment, refreshPendingPayments: () => fetchPendingPayments(),
    pendingInvoiceIds, canVoid, voidInvoice,
    schedule, scheduleTime, setScheduleTime, saveScheduleTime, isSavingSchedule, runScheduleNow, isRunningSchedule,
    rejectingPaymentId, setRejectingPaymentId,
    oneTimeCharges, chargesPagination, isChargesLoading, setChargesPage,
    showGenerateModal,
    openGenerateModal: () => setShowGenerateModal(true),
    closeGenerateModal: () => { setShowGenerateModal(false); generateForm.reset(); setExtraItems([]); },
    generateForm,
    handleGenerateSubmit: generateForm.handleSubmit(handleGenerateSubmit),
    isGenerating: generateForm.formState.isSubmitting,
    extraItems, addExtraItemRow, updateExtraItemRow, removeExtraItemRow,
    showChargeModal,
    openChargeModal: () => setShowChargeModal(true),
    closeChargeModal: () => { setShowChargeModal(false); chargeForm.reset(); setSchoolInvoiceOptions([]); },
    chargeForm,
    handleChargeSubmit: chargeForm.handleSubmit(handleChargeSubmit),
    isAddingCharge: chargeForm.formState.isSubmitting,
    schoolInvoiceOptions,
    viewingInvoice, isDetailLoading, openInvoice, closeInvoice,
    canAddItems, addItemToInvoice, isAddingItem,
  };
}
