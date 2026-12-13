"use client";

import { DocumentViewButton } from "@/components/shared/DocumentViewButton";

interface HomeworkFilesProps {
  files: ReadonlyArray<{ id: string; file_name: string; file_url: string }>;
  fetchFile?: (link: string) => Promise<Blob>;
}

export function HomeworkFiles({ files, fetchFile }: HomeworkFilesProps) {
  if (!files.length) return null;
  return (
    <ul className="flex flex-col gap-1.5">
      {files.map((file) => (
        <li key={file.id} className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-2.5 py-1.5">
          <span className="min-w-0 truncate text-sm">{file.file_name}</span>
          <DocumentViewButton link={file.file_url} fileName={file.file_name} fetchFile={fetchFile} />
        </li>
      ))}
    </ul>
  );
}
