'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { JOIN_PAGE, ROUTES } from '@/constants';
import { useAccountInvite, type InviteAudience } from '@/hooks/useAccountInvite';
import { acceptInviteSchema, type AcceptInviteFormValues } from '@/lib/validations/company-account.validation';
import { AuthCard, Button, Div, FormField, Input, P, Spinner } from '@/components/ui';

function JoinForm({ audience, token }: { audience: InviteAudience; token: string }) {
  const text = JOIN_PAGE[audience];
  const router = useRouter();
  const { invite, accept } = useAccountInvite(audience, token);
  const form = useForm<AcceptInviteFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { password: '', confirm_password: '' },
  });

  async function onSubmit(values: AcceptInviteFormValues) {
    try {
      await accept(values.password);
      toast.success(text.done);
      router.replace(ROUTES.login);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : text.invalid);
    }
  }

  if (invite.kind === 'checking') {
    return (
      <Div type="row" align="center" gap="sm">
        <Spinner />
        <P>{text.checking}</P>
      </Div>
    );
  }

  if (invite.kind === 'invalid') {
    return (
      <AuthCard title={text.title} subtitle={text.invalid}>
        <Link href={ROUTES.login} className="text-sm font-medium text-primary hover:underline">
          {text.backToLogin}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={text.title} subtitle={text.subtitle(invite.firstName, invite.login)}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Div type="col" gap="md">
          <FormField label={text.password} htmlFor="password" error={form.formState.errors.password?.message}>
            <Input id="password" type="password" autoComplete="new-password" {...form.register('password')} />
          </FormField>
          <FormField label={text.confirm} htmlFor="confirm_password" error={form.formState.errors.confirm_password?.message}>
            <Input id="confirm_password" type="password" autoComplete="new-password" {...form.register('confirm_password')} />
          </FormField>
          <Button type="submit" loading={form.formState.isSubmitting} fullWidth>
            {text.submit}
          </Button>
        </Div>
      </form>
    </AuthCard>
  );
}

function JoinContent() {
  const params = useSearchParams();
  const token = params.get('token');
  const audience: InviteAudience = params.get('for') === 'staff' ? 'staff' : 'team';
  const text = JOIN_PAGE[audience];
  if (!token) {
    return (
      <AuthCard title={text.title} subtitle={text.missing}>
        <Link href={ROUTES.login} className="text-sm font-medium text-primary hover:underline">
          {text.backToLogin}
        </Link>
      </AuthCard>
    );
  }
  return <JoinForm audience={audience} token={token} />;
}

export default function JoinPage() {
  return (
    <Suspense fallback={null}>
      <JoinContent />
    </Suspense>
  );
}
