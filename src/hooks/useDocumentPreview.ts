'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '@/lib/api-error';
import { UploadsService } from '@/services/uploads.service';

export function useDocumentPreview(fetchFile: (link: string) => Promise<Blob> = UploadsService.fetchFile) {
  const [preview, setPreview] = useState<{ url: string; type: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview.url);
  }, [preview]);

  async function open(link: string) {
    setIsLoading(true);
    try {
      const blob = await fetchFile(link);
      setPreview({ url: URL.createObjectURL(blob), type: blob.type });
    } catch (err) {
      toast.error(errorMessage(err, 'Could not open the document'));
    } finally {
      setIsLoading(false);
    }
  }

  return { preview, isLoading, open, close: () => setPreview(null) };
}
