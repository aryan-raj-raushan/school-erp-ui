'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { ParentPortalService, type ParentHomeworkItem } from '@/services/parent-portal.service';
import { useParentStore } from '@/store/parent.store';
import { errorMessage } from '@/lib/api-error';

export function useParentHomework() {
  const activeStudentId = useParentStore((s) => s.activeStudentId);
  const [items, setItems] = useState<ParentHomeworkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<ParentHomeworkItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchHomework = useCallback(() => ParentPortalService.getHomework().then(setItems), []);

  useEffect(() => {
    if (!activeStudentId) return;
    fetchHomework()
      .catch((err) => setError(errorMessage(err, 'Failed to load homework')))
      .finally(() => setIsLoading(false));
  }, [activeStudentId, fetchHomework]);

  async function submit(files: File[], note: string) {
    if (!submitting) return;
    setIsSubmitting(true);
    try {
      await ParentPortalService.submitHomework(submitting.id, files, note);
      toast.success('Homework submitted');
      setSubmitting(null);
      await fetchHomework();
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to submit homework'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    items,
    isLoading,
    error,
    submitting,
    isSubmitting,
    openSubmit: setSubmitting,
    closeSubmit: () => setSubmitting(null),
    submit,
    fetchFile: ParentPortalService.fetchHomeworkFile,
  };
}
