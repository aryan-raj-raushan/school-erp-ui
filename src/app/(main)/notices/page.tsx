"use client";

import { Megaphone, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Div,
  EmptyState,
  FormField,
  Input,
  P,
  PageCol,
  PageHeader,
  ModalFooter,
  ResponsiveModalContainer,
  ResponsiveSelect,
  Spinner,
  Tabs,
  Textarea,
  confirmAction,
} from "@/components/ui";
import { NOTICE_AUDIENCES, NOTICES_PAGE as PAGE, noticeAudienceLabel, type NoticeAudience } from "@/constants/notices.constants";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { useNotices, type NoticesTab } from "@/hooks/useNotices";

interface NoticeCardProps {
  title: string;
  message: string;
  createdAt: string;
  meta?: string;
  highlighted?: boolean;
  onClick?: () => void;
  aside?: React.ReactNode;
}

function NoticeCard({ title, message, createdAt, meta, highlighted, onClick, aside }: NoticeCardProps) {
  return (
    <Div
      type="col"
      gap="xs"
      className={`rounded-xl border p-4 ${highlighted ? "cursor-pointer border-primary/40 bg-primary/5" : "border-border bg-card"}`}
      onClick={onClick}
    >
      <Div type="row" justify="between" align="center" gap="sm">
        <P weight="semibold" color="default">{title}</P>
        {aside}
      </Div>
      <P color="muted" className="whitespace-pre-line text-sm">{message}</P>
      <P color="muted" size="xs">
        {[meta, new Date(createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })]
          .filter(Boolean)
          .join(" · ")}
      </P>
    </Div>
  );
}

const TAB_OPTIONS: { value: NoticesTab; label: string }[] = [
  { value: "sent", label: PAGE.sent },
  { value: "received", label: PAGE.received },
];

export default function NoticesPage() {
  const {
    canSend, isClassRestricted, placement,
    tab, setTab, received, sent, isLoading,
    isFormOpen, openForm, closeForm,
    audience, setAudience, title, setTitle, message, setMessage,
    canSubmit, isSending, send, remove, markRead, markAllRead,
  } = useNotices();

  async function confirmRemove(id: string) {
    const confirmed = await confirmAction({
      title: "Delete this notice?",
      description: "It disappears for everyone it was sent to.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (confirmed) await remove(id);
  }

  const hasUnread = received.some((n) => !n.is_read);

  return (
    <PageCol>
      <PageHeader
        title={PAGE.title}
        subtitle={PAGE.subtitle}
        actions={[
          {
            label: PAGE.markAllRead,
            variant: "outline",
            hidden: tab !== "received" || !hasUnread,
            onClick: markAllRead,
          },
          { label: PAGE.send, permission: PERMISSIONS.communications.create, onClick: openForm },
        ]}
      />

      {canSend && <Tabs options={TAB_OPTIONS} value={tab} onChange={setTab} className="w-full sm:w-64" />}

      {isLoading ? (
        <Div type="row" justify="center" className="py-16">
          <Spinner />
        </Div>
      ) : tab === "sent" ? (
        sent.length === 0 ? (
          <EmptyState icon={<Megaphone size={28} />} title={PAGE.emptySent} />
        ) : (
          <Div type="col" gap="sm">
            {sent.map((n) => (
              <NoticeCard
                key={n.id}
                title={n.title}
                message={n.message}
                createdAt={n.created_at}
                meta={`${noticeAudienceLabel(n)} · Read by ${n.read_count}`}
                aside={
                  <Button size="sm" variant="ghost" aria-label={`Delete ${n.title}`} onClick={() => confirmRemove(n.id)}>
                    <Trash2 size={16} className="text-destructive" />
                  </Button>
                }
              />
            ))}
          </Div>
        )
      ) : received.length === 0 ? (
        <EmptyState icon={<Megaphone size={28} />} title={PAGE.emptyReceived} />
      ) : (
        <Div type="col" gap="sm">
          {received.map((n) => (
            <NoticeCard
              key={n.id}
              title={n.title}
              message={n.message}
              createdAt={n.created_at}
              highlighted={!n.is_read}
              onClick={n.is_read ? undefined : () => markRead(n.id)}
              aside={!n.is_read && <Badge variant="primary">New</Badge>}
            />
          ))}
        </Div>
      )}

      <ResponsiveModalContainer isOpen={isFormOpen} onClose={closeForm} title={PAGE.send}>
        <Div type="col" gap="md" className="px-4 py-4">
          {!isClassRestricted && (
            <FormField label={PAGE.form.audience} required>
              <ResponsiveSelect
                value={audience}
                onChange={(e) => setAudience(e.target.value as NoticeAudience)}
                options={NOTICE_AUDIENCES}
              />
            </FormField>
          )}
          {audience === "CLASS" && (
            <Div type="grid" cols={2} gap="md">
              <FormField label={PAGE.form.class} required>
                <ResponsiveSelect
                  value={placement.selectedClassId}
                  onChange={(e) => placement.handleClassChange(e.target.value)}
                  customPlaceholder="Select class"
                  options={placement.classes.map((c) => ({ value: c.id, label: c.name }))}
                />
              </FormField>
              <FormField label={PAGE.form.section} required={isClassRestricted}>
                <ResponsiveSelect
                  value={placement.selectedSectionId}
                  onChange={(e) => placement.handleSectionChange(e.target.value)}
                  disabled={!placement.selectedClassId}
                  customPlaceholder={isClassRestricted ? "Select section" : PAGE.form.allSections}
                  options={placement.sections.map((s) => ({ value: s.id, label: s.name }))}
                />
              </FormField>
            </Div>
          )}
          <FormField label={PAGE.form.title} required>
            <Input value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
          </FormField>
          <FormField label={PAGE.form.message} required>
            <Textarea value={message} rows={5} onChange={(e) => setMessage(e.target.value)} />
          </FormField>
        </Div>
        <ModalFooter>
          <Button variant="outline" onClick={closeForm}>{PAGE.form.cancel}</Button>
          <Button disabled={!canSubmit} loading={isSending} onClick={send}>{PAGE.send}</Button>
        </ModalFooter>
      </ResponsiveModalContainer>
    </PageCol>
  );
}
