import { forwardRef } from "react";
import { formatDate } from "@/lib/utils";
import type { AdmitCardData } from "@/types/exam.types";

/** "09:00:00" → "9:00 AM" */
export function formatClock(value: string): string {
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return value;
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

const cell = "border border-gray-300 px-3 py-2 text-left align-top";

/**
 * Print/export layout of one admit card. Uses fixed light colours (not theme
 * tokens) so printouts and exported images look the same in dark mode.
 */
export const AdmitCardDocument = forwardRef<HTMLDivElement, { data: AdmitCardData }>(function AdmitCardDocument(
  { data },
  ref,
) {
  const details: [string, string][] = [
    ["Student Name", data.student.name],
    ["Admission No.", data.student.admissionNumber],
    ["Class", data.student.className],
    ["Section", data.student.sectionName ?? "—"],
    ["Roll No.", data.student.rollNumber ?? "—"],
  ];

  return (
    <div ref={ref} className="admit-card-sheet mx-auto w-full max-w-[720px] bg-white p-8 font-sans text-[13px] text-gray-900">
      <div className="border-b-2 border-gray-800 pb-4 text-center">
        <h1 className="text-xl font-bold uppercase tracking-wide">{data.school.name}</h1>
        <p className="mt-1 text-base font-semibold">Admit Card</p>
        <p className="text-gray-600">
          {data.exam.name} · {data.exam.term}
        </p>
        <p className="text-xs text-gray-600">
          {formatDate(data.exam.startDate)} – {formatDate(data.exam.endDate)}
        </p>
      </div>

      <table className="mt-5 w-full table-fixed border-collapse">
        <tbody>
          {details.map(([label, value]) => (
            <tr key={label}>
              <th className={`${cell} w-40 bg-gray-50 font-medium text-gray-600`}>{label}</th>
              <td className={`${cell} break-words font-semibold`}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wider text-gray-600">Exam Timetable</h2>
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="bg-gray-100">
            {["Subject", "Date", "Time", "Max Marks", "Pass Marks"].map((h) => (
              <th key={h} className={`${cell} font-semibold`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.schedules.length === 0 ? (
            <tr>
              <td colSpan={5} className={`${cell} text-center text-gray-500`}>
                No subjects scheduled for this class yet
              </td>
            </tr>
          ) : (
            data.schedules.map((s) => (
              <tr key={`${s.subjectName}-${s.examDate}-${s.startTime}`}>
                <td className={`${cell} font-medium`}>{s.subjectName}</td>
                <td className={`${cell} whitespace-nowrap`}>{formatDate(s.examDate)}</td>
                <td className={`${cell} whitespace-nowrap`}>
                  {formatClock(s.startTime)} – {formatClock(s.endTime)}
                </td>
                <td className={cell}>{s.examMarks}</td>
                <td className={cell}>{s.passingMarks ?? "—"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="mt-14 flex justify-between">
        {["Principal's Signature", "Student's Signature"].map((label) => (
          <div key={label} className="text-center">
            <div className="mb-1 w-40 border-b border-gray-500" />
            <p className="text-xs text-gray-600">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
});
