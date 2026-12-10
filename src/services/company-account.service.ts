import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';
import type { CompanyUser } from '@/services/company-users.service';

export interface CompanyAccountProfile extends CompanyUser {
  assigned_school_count: number;
}

export interface UpdateCompanyProfilePayload {
  first_name: string;
  last_name?: string;
  dial_code?: string;
  phone_number?: string | null;
}

export const CompanyAccountService = {
  async getProfile(): Promise<CompanyAccountProfile> {
    const res = await apiGateway.get<CompanyAccountProfile>(ENDPOINTS.companyAccount.me);
    return res.data;
  },

  async updateProfile(payload: UpdateCompanyProfilePayload): Promise<CompanyAccountProfile> {
    const res = await apiGateway.patch<CompanyAccountProfile>(ENDPOINTS.companyAccount.me, payload);
    return res.data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiGateway.post(ENDPOINTS.companyAccount.password, {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },

  async getInvite(token: string): Promise<{ email: string; first_name: string }> {
    const res = await apiGateway.get<{ email: string; first_name: string }>(ENDPOINTS.companyAccount.invite(token), {
      skipAuth: true,
      skipRefresh: true,
    });
    return res.data;
  },

  async acceptInvite(token: string, password: string): Promise<void> {
    await apiGateway.post(ENDPOINTS.companyAccount.acceptInvite, { token, password }, { skipAuth: true, skipRefresh: true });
  },
};
