'use client';

import { BadgeCheck } from 'lucide-react';
import type { OtpVerification } from '@/hooks/useOtpVerification';
import { Button, OtpInput, OtpDisplay } from '@/components/ui';

export function VerifyButton({ otp, enabled }: { otp: OtpVerification; enabled: boolean }) {
  if (otp.status === 'verified') {
    return (
      <span className="mb-0.5 inline-flex h-11 shrink-0 items-center gap-1 rounded-xl bg-emerald-50 px-3 text-sm font-semibold text-emerald-700">
        <BadgeCheck size={16} /> Verified
      </span>
    );
  }
  return (
    <Button
      type="button"
      variant="outline"
      className="mb-0.5 h-11 shrink-0 rounded-xl"
      disabled={!enabled || otp.cooldown > 0}
      loading={otp.isSending}
      onClick={() => void otp.send()}
    >
      {otp.status === 'sent' ? (otp.cooldown > 0 ? `Resend ${otp.cooldown}s` : 'Resend') : 'Send code'}
    </Button>
  );
}

export function OtpPanel({ otp }: { otp: OtpVerification }) {
  if (otp.status === 'verified') return null;
  if (otp.status === 'idle') {
    return otp.error ? <p className="text-xs font-medium text-rose-600">{otp.error}</p> : null;
  }
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/40 p-3">
      <p className="text-xs text-muted-foreground">
        Code sent to <span className="font-semibold text-foreground">{otp.sentTo}</span>. Enter the 6-digit code.
      </p>
      <OtpDisplay code={otp.displayCode} />
      <OtpInput
        value={otp.code}
        onChange={otp.setCode}
        onComplete={(code) => void otp.verify(code)}
        disabled={otp.isVerifying}
        invalid={!!otp.error}
        autoFocus
      />
      {otp.error && <p className="text-xs font-medium text-rose-600">{otp.error}</p>}
    </div>
  );
}
