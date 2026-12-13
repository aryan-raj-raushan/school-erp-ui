"use client";

import { Suspense, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { useMarkAttendance, type AttendanceSource } from "@/hooks/exam/useExamAttendance";
import { useAcademicClassSection } from "@/hooks/useAcademicClassSection";
import { useExams } from "@/hooks/exam/useExams";
import { useExamAttendanceCard } from "@/hooks/exam/useExamAttendanceCard";
import { PageHeader } from "@/components/ui/page-header";
import { useIsMobile } from "@/hooks/use-mobile";
import { ExamAttendanceMobile } from "@/components/exam/ExamAttendanceMobile";
import {
  Div,
  P,
  Button,
  Select,
  Badge,
  Spinner,
  DataTable,
  type ColumnDef,
} from "@/components/ui";
import {
  ATTENDANCE_PAGE,
  EXAM_ROUTES,
  ATTENDANCE_BADGE,
} from "@/constants/exam.constants";
import type { AttendanceStatus } from "@/types/exam.types";

type AttendanceRow = {
  student_id: string;
  student_name: string;
  roll_number?: string;
  entries: Record<string, { status: AttendanceStatus; source: AttendanceSource }>;
};

function fmtDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function ViewAttendanceContent() {
  const router = useRouter();
  const isMobile = useIsMobile();

  const {
    years,
    classes,
    sections,
    selectedAcademicYearId,
    setSelectedAcademicYearId,
    selectedClassId,
    selectedSectionId,
    handleClassChange,
    handleSectionChange,
    isLoadingClasses,
  } = useAcademicClassSection({ autoSelectCurrentYear: true, access: "assigned" });

  const {
    examId,
    setExamId,
    schedules,
    isLoadingSchedules,
    rows,
  } = useMarkAttendance({
    classId: selectedClassId,
    sectionId: selectedSectionId,
    academicYearId: selectedAcademicYearId,
  });

  const { exams } = useExams(
    selectedAcademicYearId && selectedClassId
      ? { academic_year_id: selectedAcademicYearId, class_id: selectedClassId }
      : {},
  );

  const deduplicatedExams = useMemo(() => {
    const seen = new Set<string>();
    return exams.filter((e) => {
      if (seen.has(e.exam_name)) return false;
      seen.add(e.exam_name);
      return true;
    });
  }, [exams]);

  const { canDownload: canDownloadCard, isDownloading: isDownloadingCard, downloadAttendanceCard } =
    useExamAttendanceCard({
      examId,
      classId: selectedClassId,
      academicYearId: selectedAcademicYearId,
      sectionId: selectedSectionId,
    });

  const columns = useMemo<ColumnDef<AttendanceRow>[]>(() => {
    const baseCols: ColumnDef<AttendanceRow>[] = [
      {
        id: "index",
        header: "#",
        cell: ({ row }) => row.index + 1,
      },
      {
        accessorKey: "roll_number",
        header: "Roll No.",
        cell: ({ row }) => row.original.roll_number ?? "—",
      },
      {
        accessorKey: "student_name",
        header: "Student",
        meta: { primary: true },
      },
    ];

    const scheduleCols = schedules.map(
      (schedule): ColumnDef<AttendanceRow> => ({
        id: `schedule-${schedule.id}`,
        header: `${schedule.subject_name} – ${fmtDate(schedule.exam_date)}`,
        cell: ({ row }) => {
          const entry = row.original.entries[schedule.id] ?? {
            status: "ABSENT" as AttendanceStatus,
            source: "manual" as AttendanceSource,
          };
          return (
            <Badge variant={ATTENDANCE_BADGE[entry.status]} className="text-xs">
              {entry.status}
              {entry.source === "rfid-auto" && " 📡"}
            </Badge>
          );
        },
      })
    );

    return [...baseCols, ...scheduleCols];
  }, [schedules]);

  if (isMobile) {
    return (
      <ExamAttendanceMobile
        years={years}
        classes={classes}
        sections={sections}
        exams={deduplicatedExams}
        academicYearId={selectedAcademicYearId}
        classId={selectedClassId}
        sectionId={selectedSectionId}
        examId={examId}
        onYearChange={setSelectedAcademicYearId}
        onClassChange={handleClassChange}
        onSectionChange={handleSectionChange}
        onExamChange={setExamId}
        isLoadingClasses={isLoadingClasses}
        schedules={schedules}
        isLoadingSchedules={isLoadingSchedules}
        rows={rows}
        canMarkAttendance
        canDownloadCard={canDownloadCard}
        isDownloadingCard={isDownloadingCard}
        onDownloadCard={downloadAttendanceCard}
      />
    );
  }

  return (
    <Div type="col" gap="lg">
      <PageHeader
        title="View Exam Attendance"
        subtitle="Read-only view of attendance records"
        actions={
          <Div type="row" gap="sm">
            {canDownloadCard && (
              <Button
                variant="outline"
                size="sm"
                loading={isDownloadingCard}
                onClick={downloadAttendanceCard}
              >
                <Download size={14} /> {ATTENDANCE_PAGE.buttons.downloadCard}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(EXAM_ROUTES.attendance.list)}
            >
              <ArrowLeft size={14} /> {ATTENDANCE_PAGE.buttons.back}
            </Button>
          </Div>
        }
      />

      {/* Selectors */}
      <Div variant="card" className="p-5">
        <Div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Div type="col" gap="xs">
            <P color="muted" className="text-xs font-medium">
              {ATTENDANCE_PAGE.labels.academicYear}
            </P>
            <Select
              value={selectedAcademicYearId}
              onChange={(e) => setSelectedAcademicYearId(e.target.value)}
            >
              <option value="">Select year</option>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name}
                  {y.is_current ? " (Current)" : ""}
                </option>
              ))}
            </Select>
          </Div>

          <Div type="col" gap="xs">
            <P color="muted" className="text-xs font-medium">
              {ATTENDANCE_PAGE.labels.class}
            </P>
            <Select
              value={selectedClassId}
              onChange={(e) => handleClassChange(e.target.value)}
              disabled={!selectedAcademicYearId || isLoadingClasses}
            >
              <option value="">Select class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Div>

          <Div type="col" gap="xs">
            <P color="muted" className="text-xs font-medium">
              {ATTENDANCE_PAGE.labels.section}
            </P>
            <Select
              value={selectedSectionId}
              onChange={(e) => handleSectionChange(e.target.value)}
              disabled={!selectedClassId}
            >
              <option value="">All Sections</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Div>

          <Div type="col" gap="xs">
            <P color="muted" className="text-xs font-medium">
              {ATTENDANCE_PAGE.labels.exam}
            </P>
            <Select
              value={examId}
              onChange={(e) => setExamId(e.target.value)}
              disabled={!selectedClassId}
            >
              <option value="">Select exam</option>
              {deduplicatedExams.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.exam_name}
                </option>
              ))}
            </Select>
          </Div>
        </Div>
      </Div>

      {/* Attendance grid */}
      {examId && (
        <>
          {isLoadingSchedules ? (
            <Div type="row" justify="center" className="py-10">
              <Spinner size="lg" />
            </Div>
          ) : schedules.length === 0 ? (
            <Div variant="card-dashed">
              <P color="muted">No exam schedules found for this exam.</P>
            </Div>
          ) : rows.length === 0 ? (
            <Div variant="card-dashed">
              <P color="muted">No attendance records found.</P>
            </Div>
          ) : (
            <DataTable
              columns={columns}
              data={rows}
              emptyText="No attendance records found"
            />
          )}
        </>
      )}
    </Div>
  );
}

export default function AttendanceViewPage() {
  return (
    <Suspense
      fallback={
        <Div type="row" justify="center" className="py-20">
          <Spinner size="lg" />
        </Div>
      }
    >
      <ViewAttendanceContent />
    </Suspense>
  );
}
