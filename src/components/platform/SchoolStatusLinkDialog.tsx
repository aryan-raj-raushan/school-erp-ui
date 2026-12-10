'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Copy, Link2Off, RefreshCw } from 'lucide-react';
import { SCHOOL_STATUS_LINK_DIALOG, schoolStatusUrl } from '@/constants';
import { useSchoolStatusLink } from '@/hooks/useSchoolStatusLink';
import { Button, ConfirmDialog, Div, Input, P, ResponsiveModalContainer, Spinner } from '@/components/ui';

interface SchoolStatusLinkDialogProps {
  school: { id: string; name: string };
  canManage: boolean;
  onClose: () => void;
}

type PendingAction = 'regenerate' | 'revoke' | null;

export function SchoolStatusLinkDialog({ school, canManage, onClose }: SchoolStatusLinkDialogProps) {
  const { token, isLoading, isBusy, createLink, revokeLink } = useSchoolStatusLink(school.id);
  const [pending, setPending] = useState<PendingAction>(null);

  const url = token ? schoolStatusUrl(token) : '';

  async function confirmPending() {
    await (pending === 'revoke' ? revokeLink() : createLink());
    setPending(null);
  }

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    toast.success(SCHOOL_STATUS_LINK_DIALOG.copied);
  }

  return (
    <>
      <ResponsiveModalContainer isOpen onClose={onClose} title={SCHOOL_STATUS_LINK_DIALOG.title(school.name)}>
        <Div gap="md" className="px-4 py-4">
          <P>{SCHOOL_STATUS_LINK_DIALOG.description}</P>
          {isLoading ? (
            <Spinner />
          ) : token ? (
            <Div gap="sm">
              <Div type="row" gap="sm">
                <Input readOnly value={url} onFocus={(e) => e.target.select()} />
                <Button type="button" onClick={copyLink}>
                  <Copy size={14} />
                  {SCHOOL_STATUS_LINK_DIALOG.copy}
                </Button>
              </Div>
              {canManage && (
                <Div type="row" gap="sm" justify="end">
                  <Button type="button" variant="outline" size="sm" disabled={isBusy} onClick={() => setPending('regenerate')}>
                    <RefreshCw size={14} />
                    {SCHOOL_STATUS_LINK_DIALOG.regenerate}
                  </Button>
                  <Button type="button" variant="outline" size="sm" disabled={isBusy} onClick={() => setPending('revoke')}>
                    <Link2Off size={14} />
                    {SCHOOL_STATUS_LINK_DIALOG.revoke}
                  </Button>
                </Div>
              )}
            </Div>
          ) : (
            <Div type="row" align="center" justify="between" gap="sm">
              <P color="default">{SCHOOL_STATUS_LINK_DIALOG.none}</P>
              {canManage && (
                <Button type="button" loading={isBusy} onClick={createLink}>
                  {SCHOOL_STATUS_LINK_DIALOG.create}
                </Button>
              )}
            </Div>
          )}
          <Div type="row" justify="end">
            <Button type="button" variant="outline" onClick={onClose}>
              {SCHOOL_STATUS_LINK_DIALOG.close}
            </Button>
          </Div>
        </Div>
      </ResponsiveModalContainer>

      {pending && (
        <ConfirmDialog
          destructive={pending === 'revoke'}
          title={pending === 'revoke' ? SCHOOL_STATUS_LINK_DIALOG.revoke : SCHOOL_STATUS_LINK_DIALOG.regenerate}
          description={pending === 'revoke' ? SCHOOL_STATUS_LINK_DIALOG.revokeConfirm : SCHOOL_STATUS_LINK_DIALOG.regenerateConfirm}
          confirmLabel={pending === 'revoke' ? SCHOOL_STATUS_LINK_DIALOG.revoke : SCHOOL_STATUS_LINK_DIALOG.regenerate}
          busy={isBusy}
          onClose={() => setPending(null)}
          onConfirm={confirmPending}
        />
      )}
    </>
  );
}
