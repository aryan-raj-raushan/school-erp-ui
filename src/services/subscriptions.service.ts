import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';
import type {
  Subscription, PaginationMeta, PlanType, BillingModel, RestrictionMode, PlanChangePreview, SchoolPlanOverview,
} from '@/types';

export interface SubscriptionFilters {
  page?: number;
  limit?: number;
  school_id?: string;
  status?: string;
  latest_only?: boolean;
}

export interface CreateSubscriptionPayload {
  school_id: string;
  plan_id?: string;
  plan_name?: string;
  plan_type?: PlanType;
  billing_model?: BillingModel;
  amount?: number;
  price_per_student?: number;
  currency?: string;
  max_students?: number;
  max_staff?: number;
  start_date?: string;
  end_date?: string;
  is_trial?: boolean;
  trial_end_date?: string;
  auto_renew?: boolean;
  grace_period_days?: number;
  restriction_mode?: RestrictionMode;
  restricted_resources?: string[];
  payment_methods_allowed?: string[];
}

/** Without a plan_id the current plan is kept and only its limits change. */
export interface ChangePlanPayload {
  plan_id?: string;
  plan_type?: PlanType;
  /** Null means unlimited; omitted falls back to the catalogue plan's limit. */
  max_students?: number | null;
  max_staff?: number | null;
  /** End a running trial today; otherwise the plan waits for the trial to end. */
  start_now?: boolean;
}

export interface RenewPayload {
  /** Omitted: runs until cancelled. */
  cycles?: number;
  plan_id?: string;
  plan_type?: PlanType;
  max_students?: number;
}

export interface SelectPlanPayload {
  plan_id: string;
  plan_type?: PlanType;
  seats?: number;
}

export type UpdateSubscriptionPayload = Partial<CreateSubscriptionPayload>;

export const SubscriptionsService = {
  async list(filters: SubscriptionFilters = {}): Promise<{ items: Subscription[]; pagination: PaginationMeta }> {
    const res = await apiGateway.get<Subscription[]>(ENDPOINTS.subscriptions.list, { params: filters });
    return { items: res.data, pagination: res.pagination! };
  },

  async getMy(): Promise<Subscription | null> {
    try {
      const res = await apiGateway.get<Subscription>(ENDPOINTS.subscriptions.my);
      return res.data;
    } catch {
      return null;
    }
  },

  async getById(id: string): Promise<Subscription> {
    const res = await apiGateway.get<Subscription>(ENDPOINTS.subscriptions.byId(id));
    return res.data;
  },

  async create(payload: CreateSubscriptionPayload): Promise<string> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.list, payload);
    return res.message ?? 'Subscription created';
  },

  async update(id: string, payload: UpdateSubscriptionPayload): Promise<Subscription> {
    const res = await apiGateway.patch<Subscription>(ENDPOINTS.subscriptions.byId(id), payload);
    return res.data;
  },

  async cancel(id: string, reason?: string): Promise<Subscription> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.cancel(id), { cancellation_reason: reason });
    return res.data;
  },

  async extend(id: string, days: number): Promise<Subscription> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.extend(id), { days });
    return res.data;
  },

  async renew(id: string, payload: RenewPayload): Promise<Subscription> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.renew(id), payload);
    return res.data;
  },

  async previewPlanChange(id: string, payload: ChangePlanPayload): Promise<PlanChangePreview> {
    const res = await apiGateway.post<PlanChangePreview>(ENDPOINTS.subscriptions.changePlanPreview(id), payload);
    return res.data;
  },

  async changePlan(id: string, payload: ChangePlanPayload): Promise<string> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.changePlan(id), payload);
    return res.message ?? 'Plan changed';
  },

  async cancelScheduledChange(id: string): Promise<void> {
    await apiGateway.delete(ENDPOINTS.subscriptions.scheduledChange(id));
  },

  async startScheduledNow(id: string): Promise<string> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.startScheduled(id));
    return res.message ?? `${res.data.plan_name} has started`;
  },

  async getMyPlans(seats?: number): Promise<SchoolPlanOverview> {
    const res = await apiGateway.get<SchoolPlanOverview>(ENDPOINTS.subscriptions.myPlans, { params: { seats } });
    return res.data;
  },

  async selectMyPlan(payload: SelectPlanPayload): Promise<string> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.myPlan, payload);
    return res.message ?? `You are now on ${res.data.plan_name}`;
  },

  async previewMySeats(seats: number): Promise<PlanChangePreview> {
    const res = await apiGateway.get<PlanChangePreview>(ENDPOINTS.subscriptions.mySeatsPreview, { params: { seats } });
    return res.data;
  },

  async addMySeats(seats: number): Promise<string> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.mySeats, { seats });
    return res.message ?? `You now have ${res.data.max_students} seats`;
  },

  async remind(id: string): Promise<string> {
    const res = await apiGateway.post<{ recipients: string[] }>(ENDPOINTS.subscriptions.remind(id));
    return res.message ?? `Reminder sent to ${res.data.recipients.join(', ')}`;
  },

  async startFreeTrial(schoolId: string): Promise<Subscription> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.freeTrial(schoolId));
    return res.data;
  },
};
