import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';
import { fetchAllPages } from '@/lib/api-gateway/fetch-all-pages';
import type { Staff, StaffRole, Gender, BloodGroup, StaffStatus, PaginationMeta } from '@/types';

export interface StaffFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: StaffStatus;
  role?: StaffRole;
  [key: string]: unknown;
}

/** What pickers need to list staff, readable without the staff list permission. */
export type StaffOption = Pick<
  Staff,
  'id' | 'first_name' | 'last_name' | 'employee_code' | 'joining_date' | 'profile_image' | 'role' | 'is_active'
>;

export interface StaffProfileDetails {
  state?: string;
  pincode?: string;
  bank_account_holder?: string;
  bank_name?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
  aadhaar_number?: string;
  pan_number?: string;
  aadhaar_document_url?: string;
  pan_document_url?: string;
}

export interface CreateStaffPayload extends StaffProfileDetails {
  first_name: string;
  last_name?: string;
  dial_code: string;
  phone_number: string;
  email?: string;
  role?: StaffRole;
  gender?: Gender;
  date_of_birth?: string;
  blood_group?: BloodGroup;
  address?: string;
  permanent_address?: string;
  city?: string;
  joining_date?: string;
  employee_code?: string;
  custom_role_id?: string;
  father_name?: string;
  husband_name?: string;
  reporting_to_id?: string;
  rfid_card_number?: string;
  qualification?: string;
  previous_employer?: string;
  previous_role?: string;
  total_experience?: string;
  profile_image?: string;
  password?: string;
  is_active?: boolean;
}

export interface UpdateStaffPayload extends StaffProfileDetails {
  first_name?: string;
  last_name?: string;
  dial_code?: string;
  phone_number?: string;
  email?: string;
  gender?: Gender;
  date_of_birth?: string;
  blood_group?: BloodGroup;
  address?: string;
  permanent_address?: string;
  city?: string;
  joining_date?: string;
  employee_code?: string;
  custom_role_id?: string;
  father_name?: string;
  husband_name?: string;
  reporting_to_id?: string;
  rfid_card_number?: string;
  qualification?: string;
  previous_employer?: string;
  previous_role?: string;
  total_experience?: string;
  profile_image?: string;
}

export interface OffboardPayload {
  reason?: string;
  offboard_date?: string;
}

export interface StaffLoginCredentials {
  login_id: string;
  temporary_password: string;
}

export interface StaffInvite {
  email_sent: boolean;
  invite_url: string;
}

export interface CreatedStaff {
  staff: Staff;
  login_credentials?: StaffLoginCredentials;
}

function toStaffParams({ status, ...rest }: StaffFilters): Record<string, unknown> {
  const params: Record<string, unknown> = { ...rest };
  if (status === 'ACTIVE') params.is_active = true;
  else if (status === 'OFFBOARDED' || status === 'INACTIVE') params.is_active = false;
  return params;
}

export const StaffService = {
  async list(filters: StaffFilters = {}): Promise<{ items: Staff[]; pagination: PaginationMeta }> {
    const res = await apiGateway.get<Staff[]>(ENDPOINTS.staff.list, { params: toStaffParams(filters) });
    const items = res.data ?? [];
    return {
      items,
      pagination: res.pagination ?? {
        page: filters.page ?? 1,
        limit: filters.limit ?? items.length,
        total: items.length,
        totalPages: 1,
      },
    };
  },

  async listAll(filters: Omit<StaffFilters, 'page' | 'limit'> = {}): Promise<Staff[]> {
    return fetchAllPages<Staff>(ENDPOINTS.staff.list, toStaffParams(filters));
  },

  async listOptions(): Promise<StaffOption[]> {
    const res = await apiGateway.get<StaffOption[]>(ENDPOINTS.staff.options);
    return res.data;
  },

  async listActiveTeachers(): Promise<StaffOption[]> {
    const staff = await StaffService.listOptions();
    return staff.filter((s) => s.is_active && (s.role === 'TEACHER' || s.role === 'CLASS_TEACHER'));
  },

  async getById(id: string): Promise<Staff> {
    const res = await apiGateway.get<Staff>(ENDPOINTS.staff.byId(id));
    return res.data;
  },

  async create(payload: CreateStaffPayload): Promise<CreatedStaff> {
    const res = await apiGateway.post<CreatedStaff>(ENDPOINTS.staff.list, payload);
    return res.data;
  },

  async resetPassword(id: string): Promise<StaffLoginCredentials> {
    const res = await apiGateway.post<StaffLoginCredentials>(ENDPOINTS.staff.resetPassword(id), {});
    return res.data;
  },

  async resendInvite(id: string): Promise<StaffInvite> {
    const res = await apiGateway.post<StaffInvite>(ENDPOINTS.invite.resend(id), {});
    return res.data;
  },

  async getInvite(token: string): Promise<{ login_id: string; first_name: string }> {
    const res = await apiGateway.get<{ login_id: string; first_name: string }>(ENDPOINTS.invite.byToken(token), {
      skipAuth: true,
      skipRefresh: true,
    });
    return res.data;
  },

  async acceptInvite(token: string, password: string): Promise<void> {
    await apiGateway.post(ENDPOINTS.invite.accept, { token, password }, { skipAuth: true, skipRefresh: true });
  },

  async update(id: string, payload: UpdateStaffPayload): Promise<Staff> {
    const res = await apiGateway.put<Staff>(ENDPOINTS.staff.byId(id), payload);
    return res.data;
  },

  async remove(id: string): Promise<void> {
    await apiGateway.delete(ENDPOINTS.staff.byId(id));
  },

  async offboard(id: string, payload?: OffboardPayload): Promise<Staff> {
    const res = await apiGateway.patch<Staff>(ENDPOINTS.staff.offboard(id), payload ?? {});
    return res.data;
  },

  async reonboard(id: string): Promise<Staff> {
    const res = await apiGateway.patch<Staff>(ENDPOINTS.staff.reonboard(id), {});
    return res.data;
  },

  async uploadProfileImage(file: File, staffId: string): Promise<{ url: string; s3Key: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('reference_id', staffId);
    formData.append('reference_type', 'staff');
    formData.append('document_type', 'profile_image');
    const res = await apiGateway.upload<{ url: string; s3Key: string }>(ENDPOINTS.uploads.image, formData);
    return res.data;
  },
};
