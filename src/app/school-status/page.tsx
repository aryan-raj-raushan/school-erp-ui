'use client';

import { Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { CalendarClock, GraduationCap, School, Users } from 'lucide-react';
import { APP, SCHOOL_STATUS_PAGE, SUBSCRIPTION_STATUS_BADGE } from '@/constants';
import { usePublicSchoolStatus } from '@/hooks/usePublicSchoolStatus';
import type { PublicSchoolStatus } from '@/services/school-status.service';
import { Badge, BrandLogo, Div, H1, P, Spinner } from '@/components/ui';

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
}

function StatTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Div type="row" align="center" gap="sm" className="rounded-xl border border-border/60 bg-background/60 p-4">
      <Div type="row" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</Div>
      <Div gap="xs">
        <P size="xs">{label}</P>
        <P color="default" className="text-xl font-semibold tabular-nums">{value}</P>
      </Div>
    </Div>
  );
}

function StatusView({ status }: { status: PublicSchoolStatus }) {
  const { school, subscription, counts } = status;
  const location = [school.city, school.state].filter(Boolean).join(', ');

  return (
    <Div gap="lg">
      <Div type="row" align="center" gap="md">
        <Div type="row" className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted">
          {school.logo_url ? (
            <Image src={school.logo_url} alt={school.name} width={56} height={56} className="h-full w-full object-cover" unoptimized />
          ) : (
            <School size={24} className="text-muted-foreground" />
          )}
        </Div>
        <Div gap="xs">
          <H1 className="text-xl">{school.name}</H1>
          <Div type="row" align="center" gap="sm">
            {location && <P size="xs">{location}</P>}
            <Badge variant={school.is_active ? 'success' : 'default'}>
              {school.is_active ? SCHOOL_STATUS_PAGE.accountActive : SCHOOL_STATUS_PAGE.accountInactive}
            </Badge>
          </Div>
        </Div>
      </Div>

      <Div gap="sm" className="rounded-xl border border-border/60 bg-background/60 p-4">
        <Div type="row" align="center" justify="between" gap="sm">
          <P color="default" weight="semibold">{SCHOOL_STATUS_PAGE.subscription}</P>
          {subscription && (
            <Badge variant={SUBSCRIPTION_STATUS_BADGE[subscription.status]}>
              {subscription.is_trial && subscription.status === 'TRIAL' ? SCHOOL_STATUS_PAGE.trialLabel : subscription.status}
            </Badge>
          )}
        </Div>
        {subscription ? (
          <Div gap="xs">
            <Div type="row" justify="between"><P size="xs">{SCHOOL_STATUS_PAGE.plan}</P><P color="default" size="xs">{subscription.plan_name}</P></Div>
            <Div type="row" justify="between"><P size="xs">{SCHOOL_STATUS_PAGE.started}</P><P color="default" size="xs">{formatDate(subscription.start_date)}</P></Div>
            <Div type="row" justify="between"><P size="xs">{SCHOOL_STATUS_PAGE.ends}</P><P color="default" size="xs">{formatDate(subscription.end_date)}</P></Div>
            {subscription.days_left !== null && (
              <Div type="row" align="center" gap="xs" className="pt-1">
                <CalendarClock size={14} className="text-primary" />
                <P color="default" size="xs" weight="medium">
                  {subscription.days_left > 0 ? SCHOOL_STATUS_PAGE.daysLeft(subscription.days_left) : SCHOOL_STATUS_PAGE.ended}
                </P>
              </Div>
            )}
          </Div>
        ) : (
          <P size="xs">{SCHOOL_STATUS_PAGE.noSubscription}</P>
        )}
      </Div>

      <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <StatTile icon={<GraduationCap size={20} />} label={SCHOOL_STATUS_PAGE.students} value={counts.students.toLocaleString('en-IN')} />
        <StatTile icon={<Users size={20} />} label={SCHOOL_STATUS_PAGE.staff} value={counts.staff.toLocaleString('en-IN')} />
      </Div>

      <P size="xs" className="text-center">
        {SCHOOL_STATUS_PAGE.updated(new Date(status.generated_at).toLocaleString('en-IN'))}
      </P>
    </Div>
  );
}

function SchoolStatusContent() {
  const token = useSearchParams().get('token');
  const state = usePublicSchoolStatus(token);

  if (!token) return <P className="text-center">{SCHOOL_STATUS_PAGE.missingToken}</P>;
  if (state.kind === 'loading') {
    return (
      <Div type="row" align="center" justify="center" gap="sm">
        <Spinner />
        <P>{SCHOOL_STATUS_PAGE.loading}</P>
      </Div>
    );
  }
  if (state.kind === 'error') return <P className="text-center">{SCHOOL_STATUS_PAGE.invalid}</P>;
  return <StatusView status={state.status} />;
}

export default function SchoolStatusPage() {
  return (
    <Div type="row" className="flex min-h-dvh items-center justify-center px-4 py-10">
      <Div gap="lg" className="w-full max-w-lg">
        <Div type="row" align="center" justify="center" gap="sm">
          <BrandLogo size={28} />
          <P color="default" weight="semibold">{APP.name}</P>
        </Div>
        <Div className="rounded-2xl border border-border/60 bg-white/90 p-6 shadow-sm backdrop-blur dark:bg-neutral-900/90">
          <Suspense fallback={<Spinner />}>
            <SchoolStatusContent />
          </Suspense>
        </Div>
      </Div>
    </Div>
  );
}
