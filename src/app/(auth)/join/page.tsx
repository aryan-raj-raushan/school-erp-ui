'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { JOIN_PAGE, ROUTES } from '@/constants';
import { useCompanyInvite } from '@/hooks/useCompanyInvite';
import { acceptInviteSchema, type AcceptInviteFormValues } from '@/lib/validations/company-account.validation';
import { AuthCard, Button, Div, FormField, Input, P, Spinner } from '@/components/ui';

function JoinForm({ token }: { token: string }) {
  const router = useRouter();
  const { invite, accept } = useCompanyInvite(token);
  const form = useForm<AcceptInviteFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { password: '', confirm_password: '' },
  });

  async function onSubmit(values: AcceptInviteFormValues) {
    try {
      await accept(values.password);
      toast.success(JOIN_PAGE.done);
      router.replace(ROUTES.login);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : JOIN_PAGE.invalid);
    }
  }

  if (invite.kind === 'checking') {
    return (
      <Div type="row" align="center" gap="sm">
        <Spinner />
        <P>{JOIN_PAGE.checking}</P>
      </Div>
    );
  }

  if (invite.kind === 'invalid') {
    return (
      <AuthCard title={JOIN_PAGE.title} subtitle={JOIN_PAGE.invalid}>
        <Link href={ROUTES.login} className="text-sm font-medium text-primary hover:underline">
          {JOIN_PAGE.backToLogin}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={JOIN_PAGE.title} subtitle={JOIN_PAGE.subtitle(invite.firstName, invite.email)}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Div type="col" gap="md">
          <FormField label={JOIN_PAGE.password} htmlFor="password" error={form.formState.errors.password?.message}>
            <Input id="password" type="password" autoComplete="new-password" {...form.register('password')} />
          </FormField>
          <FormField label={JOIN_PAGE.confirm} htmlFor="confirm_password" error={form.formState.errors.confirm_password?.message}>
            <Input id="confirm_password" type="password" autoComplete="new-password" {...form.register('confirm_password')} />
          </FormField>
          <Button type="submit" loading={form.formState.isSubmitting} fullWidth>
            {JOIN_PAGE.submit}
          </Button>
        </Div>
      </form>
    </AuthCard>
  );
}

function JoinContent() {
  const token = useSearchParams().get('token');
  if (!token) {
    return (
      <AuthCard title={JOIN_PAGE.title} subtitle={JOIN_PAGE.missing}>
        <Link href={ROUTES.login} className="text-sm font-medium text-primary hover:underline">
          {JOIN_PAGE.backToLogin}
        </Link>
      </AuthCard>
    );
  }
  return <JoinForm token={token} />;
}

export default function JoinPage() {
  return (
    <Suspense fallback={null}>
      <JoinContent />
    </Suspense>
  );
}
