import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  recipient_id?: string | null;
  recipient_role?: string | null;
  is_read: boolean;
  created_at: string;
}

/** A notice as its sender sees it. */
export interface SentNotice extends Omit<NotificationItem, 'is_read'> {
  class_name: string | null;
  section_name: string | null;
  read_count: number;
}

export interface SendNoticePayload {
  title: string;
  message: string;
  recipient_role: 'PARENT' | 'STAFF';
  class_id?: string;
  section_id?: string;
}

export const NotificationsService = {
  async list(): Promise<NotificationItem[]> {
    const res = await apiGateway.get<NotificationItem[]>(ENDPOINTS.notifications.list);
    return res.data;
  },

  async listSent(): Promise<SentNotice[]> {
    const res = await apiGateway.get<SentNotice[]>(ENDPOINTS.notifications.sent);
    return res.data;
  },

  async send(payload: SendNoticePayload): Promise<void> {
    await apiGateway.post(ENDPOINTS.notifications.list, payload);
  },

  async remove(id: string): Promise<void> {
    await apiGateway.delete(ENDPOINTS.notifications.byId(id));
  },

  async markRead(id: string): Promise<void> {
    await apiGateway.patch(ENDPOINTS.notifications.markRead(id), {});
  },

  async markAllRead(): Promise<void> {
    await apiGateway.patch(ENDPOINTS.notifications.markAllRead, {});
  },
};
