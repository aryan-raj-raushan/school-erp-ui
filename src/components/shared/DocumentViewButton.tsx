"use client";

import { Eye } from "lucide-react";
import { Modal, ModalBody } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useDocumentPreview } from "@/hooks/useDocumentPreview";

interface DocumentViewButtonProps {
  link?: string | null;
  fileName?: string | null;
  /** Parents read files through their own endpoints */
  fetchFile?: (link: string) => Promise<Blob>;
}

export function DocumentViewButton({ link, fileName, fetchFile }: DocumentViewButtonProps) {
  const { preview, isLoading, open, close } = useDocumentPreview(fetchFile);

  if (!link) return null;

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => void open(link)} disabled={isLoading}>
        {isLoading ? <Spinner size="sm" /> : <Eye />} View
      </Button>
      {preview && (
        <Modal title={fileName ?? "Document"} size="lg" onClose={close}>
          <ModalBody>
            {preview.type.startsWith("image/") ? (
              <img src={preview.url} alt={fileName ?? "Document"} className="mx-auto max-h-[75dvh] rounded-lg" />
            ) : (
              <iframe src={preview.url} title={fileName ?? "Document"} className="w-full h-[75dvh] rounded-lg border-0" />
            )}
          </ModalBody>
        </Modal>
      )}
    </>
  );
}
