"use client";

import { useState } from "react";
import { SendHorizonal } from "lucide-react";
import { Button, Textarea } from "@/components/ui";
import { MESSAGE_MAX_LENGTH, MESSAGES_PAGE as PAGE } from "@/constants/messages.constants";

interface MessageComposerProps {
  isSending: boolean;
  onSend: (body: string) => Promise<boolean>;
}

export function MessageComposer({ isSending, onSend }: MessageComposerProps) {
  const [body, setBody] = useState("");
  const text = body.trim();

  async function send() {
    if (!text || isSending) return;
    if (await onSend(text)) setBody("");
  }

  return (
    <div className="flex items-end gap-2 border-t border-border p-3">
      <Textarea
        rows={1}
        value={body}
        maxLength={MESSAGE_MAX_LENGTH}
        placeholder={PAGE.placeholder}
        aria-label={PAGE.placeholder}
        className="max-h-32 min-h-11 flex-1 resize-none"
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            void send();
          }
        }}
      />
      <Button aria-label={PAGE.send} disabled={!text} loading={isSending} onClick={send}>
        <SendHorizonal size={16} />
      </Button>
    </div>
  );
}
