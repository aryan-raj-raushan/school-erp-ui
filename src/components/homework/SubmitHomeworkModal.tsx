"use client";

import { useRef, useState } from "react";
import { Paperclip, X } from "lucide-react";
import { Button, Div, FormField, P, ModalFooter, ResponsiveModalContainer, Textarea } from "@/components/ui";
import { HOMEWORK_FILES_HINT, useHomeworkFiles } from "@/hooks/useHomeworkFiles";
import type { ParentHomeworkItem } from "@/services/parent-portal.service";

const MAX_NOTE_LENGTH = 1000;

interface SubmitHomeworkModalProps {
  homework: ParentHomeworkItem;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (files: File[], note: string) => void;
}

export function SubmitHomeworkModal({ homework, isSubmitting, onClose, onSubmit }: SubmitHomeworkModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { files, isFull, add, remove } = useHomeworkFiles();
  const [note, setNote] = useState(homework.submission?.student_note ?? "");
  const isReplacing = !!homework.submission?.files.length;

  function addFiles(event: React.ChangeEvent<HTMLInputElement>) {
    add(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  return (
    <ResponsiveModalContainer isOpen onClose={onClose} title={`Submit: ${homework.title}`}>
      <Div type="col" gap="md" className="px-4 py-4">
        {isReplacing && (
          <P color="muted" className="text-sm">The files you submitted earlier will be replaced by what you submit now.</P>
        )}
        <FormField label="Photos or PDF">
          <Div type="col" gap="sm">
            {files.map((file, index) => (
              <div key={`${file.name}-${index}`} className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-2.5 py-1.5">
                <span className="min-w-0 truncate text-sm">{file.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => remove(index)}
                >
                  <X size={14} />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" disabled={isFull} onClick={() => inputRef.current?.click()}>
              <Paperclip size={14} /> Add files
            </Button>
            <P color="muted" size="xs">{HOMEWORK_FILES_HINT}</P>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.pdf"
              className="hidden"
              aria-label="Homework files"
              onChange={addFiles}
            />
          </Div>
        </FormField>
        <FormField label="Note for the teacher (optional)">
          <Textarea rows={3} value={note} maxLength={MAX_NOTE_LENGTH} onChange={(e) => setNote(e.target.value)} />
        </FormField>
      </Div>
      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button disabled={!files.length && !note.trim()} loading={isSubmitting} onClick={() => onSubmit(files, note.trim())}>
          Submit
        </Button>
      </ModalFooter>
    </ResponsiveModalContainer>
  );
}
