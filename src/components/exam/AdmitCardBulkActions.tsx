"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { FileArchive, Printer } from "lucide-react";
import { Button, Div, H3, P } from "@/components/ui";
import { AdmitCardDocument } from "@/components/exam/AdmitCardDocument";
import { AdmitCardService, type AdmitCardBulkParams } from "@/services/exam.service";
import { exportCardsAsZip, waitForPaint } from "@/lib/card-export";
import { openExternal } from "@/lib/external-link";
import { errorMessage } from "@/lib/api-error";
import type { AdmitCardData } from "@/types/exam.types";

interface AdmitCardBulkActionsProps extends AdmitCardBulkParams {
  examName: string;
}

export function AdmitCardBulkActions({ examName, ...params }: AdmitCardBulkActionsProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const [cards, setCards] = useState<AdmitCardData[] | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const ready = !!params.exam_id && !!params.academic_year_id;

  async function downloadZip() {
    setProgress({ done: 0, total: 0 });
    try {
      const data = await AdmitCardService.getBulk(params);
      if (data.length === 0) {
        toast.error("No students found for this exam, class and section.");
        return;
      }
      setCards(data);
      await waitForPaint();
      const nodes = Array.from(areaRef.current?.querySelectorAll<HTMLElement>("[data-admit-card]") ?? []);
      const count = await exportCardsAsZip(
        nodes.map((node, index) => {
          const { student } = data[index];
          return {
            node,
            fileName: [student.className, student.sectionName, student.rollNumber ?? index + 1, student.name].filter(Boolean).join("-"),
          };
        }),
        `${examName}-admit-cards`,
        (done, total) => setProgress({ done, total }),
      );
      toast.success(`Downloaded ${count} admit card${count === 1 ? "" : "s"}`);
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't download admit cards"));
    } finally {
      setProgress(null);
      setCards(null);
    }
  }

  return (
    <Div type="col" gap="sm" className="border-t border-border pt-4">
      <H3 color="default">All Students</H3>
      <P color="muted" className="text-xs">
        Every student in the selected class and section (or the whole exam when none is selected).
      </P>
      <Button fullWidth variant="outline" disabled={!ready || !!progress} onClick={() => void openExternal(AdmitCardService.getPdfUrl(params))}>
        <Printer size={14} /> Print all
      </Button>
      <Button fullWidth variant="outline" disabled={!ready} loading={!!progress} onClick={() => void downloadZip()}>
        <FileArchive size={14} />
        {progress?.total ? `Preparing ${progress.done}/${progress.total}…` : "Download all (ZIP)"}
      </Button>

      {cards && (
        <div ref={areaRef} aria-hidden style={{ position: "fixed", left: -100000, top: 0, width: 720 }}>
          {cards.map((card) => (
            <div key={card.student.id} data-admit-card>
              <AdmitCardDocument data={card} />
            </div>
          ))}
        </div>
      )}
    </Div>
  );
}
