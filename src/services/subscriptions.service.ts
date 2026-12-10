import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';
import type { Subscription, PaginationMeta, PlanType, BillingModel, RestrictionMode } from '@/types';

export interface SubscriptionFilters {
  page?: number;
  limit?: number;
  school_id?: string;
  status?: string;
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

  async create(payload: CreateSubscriptionPayload): Promise<Subscription> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.list, payload);
    return res.data;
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

  async remind(id: string): Promise<string> {
    const res = await apiGateway.post<{ recipients: string[] }>(ENDPOINTS.subscriptions.remind(id));
    return res.message ?? `Reminder sent to ${res.data.recipients.join(', ')}`;
  },

  async startFreeTrial(schoolId: string): Promise<Subscription> {
    const res = await apiGateway.post<Subscription>(ENDPOINTS.subscriptions.freeTrial(schoolId));
    return res.data;
  },
};
