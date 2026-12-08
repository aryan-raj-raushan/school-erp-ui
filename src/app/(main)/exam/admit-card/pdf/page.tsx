"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AdmitCardService } from "@/services/exam.service";
import { AdmitCardDocument } from "@/components/exam/AdmitCardDocument";
import { waitForPaint } from "@/lib/card-export";
import type { AdmitCardData } from "@/types/exam.types";

/** Hides the app shell so only the cards reach the printer, one card per A4 page. */
const PRINT_CSS = `
  @page { size: A4; margin: 1cm; }
  @media print {
    body * { visibility: hidden !important; }
    #admit-card-print, #admit-card-print * { visibility: visible !important; }
    #admit-card-print { position: absolute; inset: 0 auto auto 0; width: 100%; }
    .admit-card-page { break-after: page; }
    .admit-card-page:last-child { break-after: auto; }
    .admit-card-sheet { max-width: 100% !important; padding: 0 !important; }
  }
`;

function PrintContent() {
  const params = useSearchParams();
  const studentId = params.get("student_id") ?? "";
  const examId = params.get("exam_id") ?? "";
  const academicYearId = params.get("academic_year_id") ?? "";
  const classId = params.get("class_id") ?? "";
  const sectionId = params.get("section_id") ?? "";

  const [cards, setCards] = useState<AdmitCardData[] | null>(null);
  const [loadError, setError] = useState("");
  const error = !examId || !academicYearId ? "Missing exam or academic year." : loadError;

  useEffect(() => {
    if (!examId || !academicYearId) return;
    const load = studentId
      ? AdmitCardService.getData({ student_id: studentId, exam_id: examId, academic_year_id: academicYearId }).then((d) => [d])
      : AdmitCardService.getBulk({ exam_id: examId, academic_year_id: academicYearId, class_id: classId, section_id: sectionId });
    load
      .then(async (data) => {
        if (data.length === 0) {
          setError("No students found for this exam, class and section.");
          return;
        }
        setCards(data);
        await waitForPaint();
        window.print();
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Failed to load admit cards."));
  }, [studentId, examId, academicYearId, classId, sectionId]);

  if (error || !cards) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className={error ? "text-sm text-red-600" : "text-sm text-muted-foreground"}>
          {error || "Preparing admit cards…"}
        </p>
      </div>
    );
  }

  return (
    <div id="admit-card-print" className="flex flex-col gap-6">
      <style>{PRINT_CSS}</style>
      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 print:hidden">
        <p className="text-sm text-muted-foreground">
          {`${cards.length} admit card${cards.length > 1 ? "s" : ""} ready — use your browser's print dialog to print or save as PDF.`}
        </p>
        <button type="button" className="text-sm font-semibold text-primary hover:underline" onClick={() => window.print()}>
          Print again
        </button>
      </div>
      {cards.map((card) => (
        <div key={card.student.id} className="admit-card-page rounded-xl border border-border print:rounded-none print:border-0">
          <AdmitCardDocument data={card} />
        </div>
      ))}
    </div>
  );
}

export default function AdmitCardPdfPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <PrintContent />
    </Suspense>
  );
}
