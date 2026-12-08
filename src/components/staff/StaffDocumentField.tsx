"use client";

import { useRef } from "react";
import { FileUp } from "lucide-react";
import { Button, FormField } from "@/components/ui";
import { DocumentViewButton } from "@/components/shared/DocumentViewButton";

interface StaffDocumentFieldProps {
  label: string;
  url?: string | null;
  pendingFile?: File;
  isUploading?: boolean;
  disabled?: boolean;
  onSelect?: (file: File) => void;
}

export function StaffDocumentField({ label, url, pendingFile, isUploading, disabled, onSelect }: StaffDocumentFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const status = pendingFile ? `${pendingFile.name} — uploads when you save` : url ? "Uploaded" : "Not uploaded";

  return (
    <FormField label={label} hint="PDF, JPG or PNG · max 10MB">
      <div className="flex min-h-11 items-center gap-2 rounded-[8px] border border-border/60 bg-muted/30 px-3 py-1.5">
        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{status}</span>
        {url && !pendingFile && <DocumentViewButton link={url} fileName={label} />}
        {onSelect && !disabled && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onSelect(file);
                e.target.value = "";
              }}
            />
            <Button type="button" variant="outline" size="sm" loading={isUploading} onClick={() => inputRef.current?.click()}>
              <FileUp size={14} /> {url || pendingFile ? "Replace" : "Upload"}
            </Button>
          </>
        )}
      </div>
    </FormField>
  );
}
