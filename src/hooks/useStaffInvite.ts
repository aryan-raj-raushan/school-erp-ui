"use client";

import { useCallback, useState } from "react";
import { APP } from "@/constants";
import { errorMessage } from "@/lib/api-error";
import { emailToast } from "@/lib/email-toast";
import { StaffService } from "@/services/staff.service";
import type { Staff } from "@/types";
import type { InviteLink } from "@/components/shared/InviteLinkModal";

/** Sends a staff member a link to set their own password, and offers it for sharing by hand. */
export function useStaffInvite() {
  const [invite, setInvite] = useState<InviteLink | null>(null);

  const sendInvite = useCallback(async (staff: Staff) => {
    const progress = emailToast(
      staff.email ? `Sending invite email to ${staff.email}…` : `Creating invite link for ${staff.first_name}…`,
    );
    try {
      const { email_sent, invite_url } = await StaffService.resendInvite(staff.id);
      if (email_sent) {
        progress.success(`Invite sent to ${staff.first_name}`, `Email sent to ${staff.email}`);
      } else if (staff.email) {
        progress.warning("Invite email not sent", "Share the invite link with them directly.");
      } else {
        progress.success(`Invite link ready for ${staff.first_name}`, "No email on file. Share the link directly.");
      }
      setInvite({
        title: `Invite for ${staff.first_name}`,
        url: invite_url,
        description: email_sent
          ? `Emailed to ${staff.email}. You can also share the link yourself. It works once, for 7 days.`
          : "Share this link so they can set their own password. It works once, for 7 days.",
        phone: staff.phone_number,
        dialCode: staff.dial_code,
        message: [
          `Hello ${staff.first_name},`,
          `Set your ${APP.name} password here: ${invite_url}`,
          `Login ID: ${staff.phone_number}`,
        ].join("\n"),
      });
    } catch (err) {
      progress.error(errorMessage(err, "Failed to send the invite"));
    }
  }, []);

  const closeInvite = useCallback(() => setInvite(null), []);

  return { invite, sendInvite, closeInvite };
}
