'use client';

import Link from 'next/link';
import { Button, Div, P } from '@/components/ui';
import { MY_PLAN } from '@/constants';
import { useSeatAlert } from '@/hooks/useSeatAlert';
import { seatWarning } from '@/lib/plan-format';

/** Tells the school that student seats are running out, before adding a student fails. */
export function SeatAlert() {
  const students = useSeatAlert();
  const warning = students && seatWarning(students);
  if (!warning) return null;

  return (
    <Div
      type="row"
      justify="between"
      align="center"
      gap="sm"
      className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2"
    >
      <P color="default" weight="medium">{warning}</P>
      <Link href="/invoices">
        <Button size="sm" variant="outline">{MY_PLAN.manage}</Button>
      </Link>
    </Div>
  );
}
