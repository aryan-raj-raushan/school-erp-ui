"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button, Div, Input, P, ResponsiveModalContainer } from "@/components/ui";
import { errorMessage } from "@/lib/api-error";
import { WhatsAppButton } from "./WhatsAppButton";

export interface InviteLink {
  title: string;
  url: string;
  description: string;
  phone?: string | null;
  dialCode?: string | null;
  message?: string;
}

export function InviteLinkModal({ invite, onClose }: { invite: InviteLink | null; onClose: () => void }) {
  if (!invite) return null;

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch (err) {
      toast.error(errorMessage(err, "Could not copy — please select the link and copy it"));
    }
  }

  return (
    <ResponsiveModalContainer isOpen onClose={onClose} title={invite.title}>
      <Div type="col" gap="md" className="px-4 py-4">
        <P color="muted" className="text-sm">{invite.description}</P>
        <Div type="row" gap="sm">
          <Input readOnly value={invite.url} aria-label="Invite link" onFocus={(e) => e.target.select()} />
          <Button type="button" onClick={() => copy(invite.url)}>
            <Copy size={14} /> Copy
          </Button>
        </Div>
        <Div type="row" justify="between" align="center">
          <WhatsAppButton phone={invite.phone} dialCode={invite.dialCode} message={invite.message} label="Send on WhatsApp" />
          <Button type="button" variant="outline" onClick={onClose}>Done</Button>
        </Div>
      </Div>
    </ResponsiveModalContainer>
  );
}
