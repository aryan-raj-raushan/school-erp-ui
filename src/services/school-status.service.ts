import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';
import type { SubscriptionStatus } from '@/types';

export interface PublicSchoolStatus {
  school: {
    name: string;
    city: string | null;
    state: string | null;
    logo_url: string | null;
    is_active: boolean;
  };
  subscription: {
    status: SubscriptionStatus;
    plan_name: string;
    is_trial: boolean;
    start_date: string | null;
    end_date: string | null;
    days_left: number | null;
  } | null;
  counts: { students: number; staff: number };
  generated_at: string;
}

export const SchoolStatusService = {
  async getLink(schoolId: string): Promise<string | null> {
    const res = await apiGateway.get<{ token: string | null }>(ENDPOINTS.schools.statusLink(schoolId));
    return res.data.token;
  },

  async rotateLink(schoolId: string): Promise<string> {
    const res = await apiGateway.post<{ token: string }>(ENDPOINTS.schools.statusLink(schoolId));
    return res.data.token;
  },

  async revokeLink(schoolId: string): Promise<void> {
    await apiGateway.delete(ENDPOINTS.schools.statusLink(schoolId));
  },

  async getPublic(token: string): Promise<PublicSchoolStatus> {
    const res = await apiGateway.get<PublicSchoolStatus>(ENDPOINTS.schools.publicStatus(token), {
      skipAuth: true,
      skipRefresh: true,
    });
    return res.data;
  },
};
