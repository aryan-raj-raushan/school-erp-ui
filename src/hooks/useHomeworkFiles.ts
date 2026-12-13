'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { documentFileError, MAX_UPLOAD_MB } from '@/services/uploads.service';

const MAX_FILES = 5;

export const HOMEWORK_FILES_HINT = `Up to ${MAX_FILES} files, JPG, PNG or PDF, ${MAX_UPLOAD_MB} MB each`;

export function useHomeworkFiles() {
  const [files, setFiles] = useState<File[]>([]);

  function add(picked: File[]) {
    const usable = picked.filter((file) => {
      const problem = documentFileError(file);
      if (problem) toast.error(problem);
      return !problem;
    });
    if (files.length + usable.length > MAX_FILES) toast.error(`You can add up to ${MAX_FILES} files`);
    setFiles([...files, ...usable].slice(0, MAX_FILES));
  }

  return {
    files,
    isFull: files.length >= MAX_FILES,
    add,
    remove: (index: number) => setFiles(files.filter((_, i) => i !== index)),
  };
}
