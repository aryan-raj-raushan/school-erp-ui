import { apiGateway } from '@/lib/api-gateway/api-gateway.instance';
import { ENDPOINTS } from '@/lib/api-gateway/endpoints';

export interface Conversation {
  id: string;
  /** Null for the school office. */
  staff_id: string | null;
  staff_name: string | null;
  parent_name: string;
  parent_relation: string;
  student_name: string;
  class_label: string | null;
  accepts_replies: boolean;
  last_message: string | null;
  last_message_at: string;
  unread_count: number;
}

export interface ConversationMessage {
  id: string;
  from_parent: boolean;
  sender_name: string | null;
  body: string;
  created_at: string;
}

export interface Thread {
  conversation: Conversation;
  messages: ConversationMessage[];
}

/** Someone a new conversation can be started with. */
export interface MessageContact {
  id: string;
  name: string;
  description: string;
}

export interface ParentRecipient {
  parent_id: string;
  parent_name: string;
  relation: string;
  student_name: string;
  class_label: string | null;
  phone_number: string;
}

/** The same screens serve both sides of a conversation, each through its own endpoints. */
export interface MessagesApi {
  list: () => Promise<Conversation[]>;
  open: (id: string) => Promise<Thread>;
  reply: (id: string, body: string) => Promise<Thread>;
  start: (contactId: string, body: string) => Promise<Thread>;
  unreadCount: () => Promise<number>;
}

function messagesApi(base: string, startPayload: (contactId: string) => Record<string, string | undefined>): MessagesApi {
  return {
    async list() {
      const res = await apiGateway.get<Conversation[]>(base);
      return res.data;
    },
    async open(id) {
      const res = await apiGateway.get<Thread>(`${base}/${id}`);
      return res.data;
    },
    async reply(id, body) {
      const res = await apiGateway.post<Thread>(`${base}/${id}/reply`, { body });
      return res.data;
    },
    async start(contactId, body) {
      const res = await apiGateway.post<Thread>(base, { ...startPayload(contactId), body });
      return res.data;
    },
    async unreadCount() {
      const res = await apiGateway.get<{ count: number }>(`${base}/unread-count`);
      return res.data.count;
    },
  };
}

export const SCHOOL_OFFICE_CONTACT = 'office';

export const StaffMessages = messagesApi(ENDPOINTS.messages.staff, (parentId) => ({ parent_id: parentId }));

export const ParentMessages = messagesApi(ENDPOINTS.messages.parent, (staffId) => ({
  staff_id: staffId === SCHOOL_OFFICE_CONTACT ? undefined : staffId,
}));

export async function searchParentRecipients(search: string): Promise<MessageContact[]> {
  const res = await apiGateway.get<ParentRecipient[]>(ENDPOINTS.messages.recipients, { params: { search } });
  return res.data.map((r) => ({
    id: r.parent_id,
    name: `${r.parent_name} (${r.relation.toLowerCase()})`,
    description: [r.student_name, r.class_label, r.phone_number].filter(Boolean).join(' · '),
  }));
}

export async function listSchoolContacts(): Promise<MessageContact[]> {
  const res = await apiGateway.get<{ staff_id: string | null; name: string; description: string }[]>(
    ENDPOINTS.messages.contacts,
  );
  return res.data.map((c) => ({ id: c.staff_id ?? SCHOOL_OFFICE_CONTACT, name: c.name, description: c.description }));
}
