"use client";

import { Div, H1, P, Badge, Button, Spinner, EmptyState } from "@/components/ui";
import { BookOpen, Upload } from "lucide-react";
import { HomeworkFiles } from "@/components/homework/HomeworkFiles";
import { SubmitHomeworkModal } from "@/components/homework/SubmitHomeworkModal";
import { useParentHomework } from "@/hooks/useParentHomework";
import type { ParentHomeworkItem } from "@/services/parent-portal.service";
import type { SubmissionStatus } from "@/types";

const SUBMISSION_BADGE: Record<SubmissionStatus, { label: string; variant: "success" | "warning" | "danger" | "info" }> = {
  PENDING: { label: "Pending", variant: "warning" },
  SUBMITTED: { label: "Submitted", variant: "info" },
  LATE: { label: "Submitted late", variant: "danger" },
  GRADED: { label: "Checked", variant: "success" },
};

const canSubmit = (hw: ParentHomeworkItem) =>
  hw.student_upload_allowed && hw.status === "ACTIVE" && hw.submission?.status !== "GRADED";

interface HomeworkCardProps {
  hw: ParentHomeworkItem;
  fetchFile: (link: string) => Promise<Blob>;
  onSubmit: () => void;
}

function HomeworkCard({ hw, fetchFile, onSubmit }: HomeworkCardProps) {
  const { submission } = hw;
  const badge = SUBMISSION_BADGE[submission?.status ?? "PENDING"];
  const hasSubmitted = !!submission?.submitted_at;

  return (
    <Div type="col" gap="sm" className="rounded-xl border border-border bg-card p-4">
      <Div type="row" justify="between" align="start" gap="sm">
        <Div type="col" gap="xs" className="min-w-0">
          <P className="font-semibold">{hw.title}</P>
          {hw.subject_name && <P color="muted" className="text-xs">{hw.subject_name}</P>}
        </Div>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </Div>
      {hw.description && <P color="muted" className="whitespace-pre-line text-sm">{hw.description}</P>}
      <HomeworkFiles files={hw.attachments} fetchFile={fetchFile} />
      <P color="muted" className="text-xs">
        Due: {hw.due_date ? new Date(hw.due_date).toLocaleDateString("en-IN") : "—"}
      </P>

      {submission && (!!submission.files.length || submission.student_note || submission.remarks) && (
        <Div type="col" gap="xs" className="border-t border-border pt-3">
          {!!submission.files.length && <P className="text-xs font-semibold">Your files</P>}
          <HomeworkFiles files={submission.files} fetchFile={fetchFile} />
          {submission.student_note && <P className="whitespace-pre-line text-sm">Your note: {submission.student_note}</P>}
          {submission.remarks && <P className="text-sm">Teacher&apos;s remarks: {submission.remarks}</P>}
        </Div>
      )}

      {canSubmit(hw) && (
        <Button size="sm" variant={hasSubmitted ? "outline" : "default"} className="self-start" onClick={onSubmit}>
          <Upload size={14} /> {hasSubmitted ? "Submit again" : "Submit homework"}
        </Button>
      )}
    </Div>
  );
}

export default function ParentHomeworkPage() {
  const { items, isLoading, error, submitting, isSubmitting, openSubmit, closeSubmit, submit, fetchFile } = useParentHomework();

  return (
    <Div type="col" gap="lg" className="p-4 sm:p-6">
      <H1 className="text-2xl font-bold">Homework</H1>

      {isLoading ? (
        <Div type="row" align="center" justify="center" className="py-16"><Spinner /></Div>
      ) : error ? (
        <Badge variant="danger">{error}</Badge>
      ) : items.length === 0 ? (
        <EmptyState icon={<BookOpen size={28} />} title="No homework assigned yet" />
      ) : (
        <Div type="col" gap="sm">
          {items.map((hw) => (
            <HomeworkCard key={hw.id} hw={hw} fetchFile={fetchFile} onSubmit={() => openSubmit(hw)} />
          ))}
        </Div>
      )}

      {submitting && (
        <SubmitHomeworkModal
          key={submitting.id}
          homework={submitting}
          isSubmitting={isSubmitting}
          onClose={closeSubmit}
          onSubmit={submit}
        />
      )}
    </Div>
  );
}
