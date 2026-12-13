import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';

export interface PromoteStudentsPayload {
  from_academic_year_id: string;
  to_academic_year_id: string;
  promotions: { student_id: string; to_class_id: string; to_section_id: string }[];
}

export interface PromotionResult {
  promoted: number;
  failed: number;
}

export const PromotionsService = {
  async promote(payload: PromoteStudentsPayload): Promise<PromotionResult> {
    const res = await apiGateway.post<PromotionResult>(ENDPOINTS.promotions.bulk, payload);
    return res.data;
  },
};
