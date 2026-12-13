"use client";

import { Suspense, useEffect, useMemo } from "react";
import { openExternal } from "@/lib/external-link";
import { FileText, Printer, Search } from "lucide-react";
import { useAdmitCard } from "@/hooks/exam/useExamSittingAndAdmit";
import { useAdmitCardSelectors } from "@/hooks/exam/useAdmitCardSelectors";
import { useAcademicClassSection } from "@/hooks/useAcademicClassSection";
import { useExams } from "@/hooks/exam/useExams";
import { PageHeader } from "@/components/ui/page-header";
import {
  Div,
  H2,
  H3,
  P,
  Button,
  Select,
  Spinner,
  MobileSelectField,
} from "@/components/ui";
import { ADMIT_CARD_PAGE } from "@/constants/exam.constants";
import { AdmitCardBulkActions } from "@/components/exam/AdmitCardBulkActions";
import { formatClock } from "@/components/exam/AdmitCardDocument";
import { formatDate } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { SessionPicker } from "@/components/shared/SessionPicker";

// ── Admit Card Preview ────────────────────────────────────────────────────────

function AdmitCardPreview({
  data,
}: {
  data: NonNullable<ReturnType<typeof useAdmitCard>["cardData"]>;
}) {
  return (
    <Div
      variant="card"
      className="p-0 overflow-hidden border-2 border-border max-w-2xl"
    >
      {/* Card header */}
      <Div className="bg-primary px-6 py-4 text-center">
        <H2 className="text-primary-foreground text-lg font-bold">
          {data.school.name}
        </H2>
        <P className="text-primary-foreground/80 text-sm">
          {ADMIT_CARD_PAGE.preview.title}
        </P>
      </Div>

      {/* Exam info */}
      <Div className="bg-muted/50 px-6 py-3 border-b border-border text-center">
        <P color="default" className="font-semibold">
          {data.exam.name}
        </P>
        <P color="muted" className="text-xs">
          {data.exam.term} &nbsp;|&nbsp; {formatDate(data.exam.startDate)} –{" "}
          {formatDate(data.exam.endDate)}
        </P>
      </Div>

      {/* Student details */}
      <Div className="px-6 py-4">
        <Div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
          {[
            [ADMIT_CARD_PAGE.preview.student, data.student.name],
            [ADMIT_CARD_PAGE.preview.admissionNo, data.student.admissionNumber],
            [ADMIT_CARD_PAGE.preview.rollNo, data.student.rollNumber ?? "—"],
            [ADMIT_CARD_PAGE.preview.class, data.student.className],
            [ADMIT_CARD_PAGE.preview.section, data.student.sectionName ?? "—"],
          ].map(([label, value]) => (
            <Div key={label} type="row" justify="between" gap="sm">
              <P color="muted" className="text-xs shrink-0">
                {label}:
              </P>
              <P color="default" className="text-xs font-medium text-right">
                {value}
              </P>
            </Div>
          ))}
        </Div>
      </Div>

      {/* Timetable */}
      <Div className="px-6 pb-4">
        <P
          color="default"
          className="text-xs font-semibold uppercase tracking-wider mb-2"
        >
          {ADMIT_CARD_PAGE.preview.timetable}
        </P>
        <ul className="flex flex-col gap-2 sm:hidden">
          {data.schedules.map((s, i) => (
            <li key={i} className="rounded-xl border border-border p-3 text-xs">
              <P className="text-sm font-semibold text-foreground">{s.subjectName}</P>
              <P className="mt-0.5 text-muted-foreground">
                {formatDate(s.examDate)} · {formatClock(s.startTime)} – {formatClock(s.endTime)}
              </P>
              <P className="text-muted-foreground">
                Max {s.examMarks} · Pass {s.passingMarks}
              </P>
            </li>
          ))}
        </ul>
        <Div className="hidden overflow-hidden rounded-lg border border-border sm:block">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/60 border-b border-border">
                {[
                  ADMIT_CARD_PAGE.preview.subject,
                  ADMIT_CARD_PAGE.preview.date,
                  ADMIT_CARD_PAGE.preview.time,
                  ADMIT_CARD_PAGE.preview.maxMarks,
                  ADMIT_CARD_PAGE.preview.passingMarks,
                ].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2 text-left font-medium text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.schedules.map((s, i) => (
                <tr
                  key={i}
                  className="border-b border-border last:border-0 even:bg-muted/20"
                >
                  <td className="px-3 py-2 font-medium text-foreground">
                    {s.subjectName}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                    {formatDate(s.examDate)}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                    {formatClock(s.startTime)} – {formatClock(s.endTime)}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {s.examMarks}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {s.passingMarks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Div>
      </Div>

      {/* Signatures */}
      <Div
        type="row"
        justify="between"
        className="px-6 pb-6 pt-2 border-t border-border"
      >
        <Div type="col" align="center" gap="xs">
          <Div className="h-10 w-32 border-b border-foreground/30" />
          <P color="muted" className="text-xs">
            {ADMIT_CARD_PAGE.preview.principalSign}
          </P>
        </Div>
        <Div type="col" align="center" gap="xs">
          <Div className="h-10 w-32 border-b border-foreground/30" />
          <P color="muted" className="text-xs">
            {ADMIT_CARD_PAGE.preview.studentSign}
          </P>
        </Div>
      </Div>
    </Div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

function AdmitCardContent() {
  const isMobile = useIsMobile();
  const {
    setAcademicYearId,
    examId,
    setExamId,
    studentId,
    setStudentId,
    cardData,
    isLoading,
    generate,
    getPdfUrl,
  } = useAdmitCard();

  const { years, selectedAcademicYearId, setSelectedAcademicYearId } =
    useAcademicClassSection({ autoSelectCurrentYear: true });

  const { exams } = useExams(
    selectedAcademicYearId ? { academic_year_id: selectedAcademicYearId, is_published: true } : {}
  );

  // Deduplicate exams by exam_name to avoid duplicates when created with multiple classes
  const deduplicatedExams = useMemo(() => {
    const seen = new Set<string>();
    return exams.filter((e) => {
      if (seen.has(e.exam_name)) return false;
      seen.add(e.exam_name);
      return true;
    });
  }, [exams]);

  useEffect(() => {
    if (selectedAcademicYearId) setAcademicYearId(selectedAcademicYearId);
  }, [selectedAcademicYearId, setAcademicYearId]);

  const {
    classes,
    classId,
    setClassId,
    sections,
    sectionId,
    setSectionId,
    students,
    studentsLoading,
  } = useAdmitCardSelectors(examId, selectedAcademicYearId);

  return (
    <Div type="col" gap="lg">
      <PageHeader
        title={ADMIT_CARD_PAGE.pageHeading.title}
        subtitle={ADMIT_CARD_PAGE.pageHeading.subtitle}
      />

      <Div type="col" gap="xl" className="lg:flex-row lg:items-start">
        {/* Left panel — selectors */}
        <Div variant="card" className="p-5 lg:w-80 shrink-0">
          <Div type="col" gap="md">
            <H3 color="default">Generate Admit Card</H3>

            {isMobile ? (
              <Div type="col" gap="sm">
                <SessionPicker years={years} value={selectedAcademicYearId} onChange={setSelectedAcademicYearId}>
                  <MobileSelectField
                    label={ADMIT_CARD_PAGE.labels.academicYear}
                    required
                    placeholder="Select year"
                    value={selectedAcademicYearId}
                    onChange={(value) => {
                      setSelectedAcademicYearId(value);
                      setExamId("");
                      setStudentId("");
                    }}
                    options={years.map((y) => ({
                      value: y.id,
                      label: `${y.name}${y.is_current ? " (Current)" : ""}`,
                    }))}
                  />
                </SessionPicker>
                <MobileSelectField
                  label={ADMIT_CARD_PAGE.labels.exam}
                  required
                  placeholder="Select exam"
                  disabled={!selectedAcademicYearId}
                  value={examId}
                  onChange={(value) => {
                    setExamId(value);
                    setStudentId("");
                  }}
                  options={deduplicatedExams.map((e) => ({ value: e.id, label: e.exam_name }))}
                />
                {classes.length > 0 && (
                  <MobileSelectField
                    label="Class"
                    placeholder="All classes"
                    disabled={!examId}
                    value={classId}
                    onChange={(value) => {
                      setClassId(value);
                      setStudentId("");
                    }}
                    options={classes.map((c) => ({ value: c.id, label: c.name }))}
                  />
                )}
                {sections.length > 0 && (
                  <MobileSelectField
                    label="Section"
                    placeholder="All sections"
                    disabled={!examId}
                    value={sectionId}
                    onChange={(value) => {
                      setSectionId(value);
                      setStudentId("");
                    }}
                    options={sections.map((sec) => ({ value: sec.id, label: sec.name }))}
                  />
                )}
                <MobileSelectField
                  label={ADMIT_CARD_PAGE.labels.student}
                  required
                  placeholder={studentsLoading ? "Loading students…" : "Select student"}
                  disabled={!examId || studentsLoading}
                  value={studentId}
                  onChange={setStudentId}
                  options={students.map((st) => ({
                    value: st.id,
                    label: `${[st.first_name, st.last_name].filter(Boolean).join(" ")}${st.roll_number ? ` (#${st.roll_number})` : ""}`,
                  }))}
                />
              </Div>
            ) : (
              <>
            <SessionPicker years={years} value={selectedAcademicYearId} onChange={setSelectedAcademicYearId}>
              <Div type="col" gap="xs">
                <P color="muted" className="text-xs font-medium">
                  {ADMIT_CARD_PAGE.labels.academicYear} *
                </P>
                <Select
                  value={selectedAcademicYearId}
                  onChange={(e) => {
                    setSelectedAcademicYearId(e.target.value);
                    setExamId("");
                    setStudentId("");
                  }}
                >
                  <option value="">Select year</option>
                  {years.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.name}{y.is_current ? " (Current)" : ""}
                    </option>
                  ))}
                </Select>
              </Div>
            </SessionPicker>

            <Div type="col" gap="xs">
              <P color="muted" className="text-xs font-medium">
                {ADMIT_CARD_PAGE.labels.exam} *
              </P>
              <Select
                value={examId}
                onChange={(e) => { setExamId(e.target.value); setStudentId(""); }}
                disabled={!selectedAcademicYearId}
              >
                <option value="">Select exam</option>
                {deduplicatedExams.map((e) => (
                  <option key={e.id} value={e.id}>{e.exam_name}</option>
                ))}
              </Select>
            </Div>

            {classes.length > 0 && (
              <Div type="col" gap="xs">
                <P color="muted" className="text-xs font-medium">Class</P>
                <Select
                  value={classId}
                  onChange={(e) => { setClassId(e.target.value); setStudentId(""); }}
                  disabled={!examId}
                >
                  <option value="">All classes</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </Div>
            )}

            {sections.length > 0 && (
              <Div type="col" gap="xs">
                <P color="muted" className="text-xs font-medium">Section</P>
                <Select
                  value={sectionId}
                  onChange={(e) => { setSectionId(e.target.value); setStudentId(""); }}
                  disabled={!examId}
                >
                  <option value="">All sections</option>
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              </Div>
            )}

            <Div type="col" gap="xs">
              <P color="muted" className="text-xs font-medium">
                {ADMIT_CARD_PAGE.labels.student} *
              </P>
              <Select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                disabled={!examId || studentsLoading}
              >
                <option value="">
                  {studentsLoading ? "Loading students…" : "Select student"}
                </option>
                {students.map((s) => {
                  const name = [s.first_name, s.last_name].filter(Boolean).join(" ");
                  return (
                    <option key={s.id} value={s.id}>
                      {name}{s.roll_number ? ` (#${s.roll_number})` : ""}
                    </option>
                  );
                })}
              </Select>
            </Div>

              </>
            )}

            <Button
              fullWidth
              onClick={generate}
              loading={isLoading}
              disabled={!examId || !studentId}
            >
              <Search size={14} /> {ADMIT_CARD_PAGE.buttons.generate}
            </Button>

            {cardData && (
              <Button
                fullWidth
                variant="outline"
                onClick={() => void openExternal(getPdfUrl())}
              >
                <Printer size={14} /> {ADMIT_CARD_PAGE.buttons.download}
              </Button>
            )}

            <AdmitCardBulkActions
              examName={deduplicatedExams.find((e) => e.id === examId)?.exam_name ?? "exam"}
              exam_id={examId}
              academic_year_id={selectedAcademicYearId}
              class_id={classId}
              section_id={sectionId}
            />
          </Div>
        </Div>

        {/* Right panel — preview */}
        <Div type="col" gap="md" className="flex-1 min-w-0">
          {isLoading ? (
            <Div type="row" justify="center" className="py-20">
              <Spinner size="lg" />
            </Div>
          ) : cardData ? (
            <AdmitCardPreview data={cardData} />
          ) : (
            <Div variant="card-dashed" className="flex-1">
              <Div type="col" align="center" gap="sm" className="py-10">
                <FileText size={40} className="text-muted-foreground/40" />
                <P color="muted">{ADMIT_CARD_PAGE.preview.noData}</P>
              </Div>
            </Div>
          )}
        </Div>
      </Div>
    </Div>
  );
}

export default function AdmitCardPage() {
  return (
    <Suspense
      fallback={
        <Div type="row" justify="center" className="py-20">
          <Spinner size="lg" />
        </Div>
      }
    >
      <AdmitCardContent />
    </Suspense>
  );
}