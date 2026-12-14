import { PrintLetterhead } from "@/components/print/PrintLetterhead";
import { DAY_LABELS } from "@/constants";
import type { useViewTimetable } from "@/hooks/useViewTimetable";

const cell = "border border-gray-400 px-1 py-2 text-center align-middle break-words";

type TimetableDocumentProps = Pick<
  ReturnType<typeof useViewTimetable>,
  "timetable" | "periods" | "days" | "getCell" | "getPeriodTime"
>;

export function TimetableDocument({ timetable, periods, days, getCell, getPeriodTime }: TimetableDocumentProps) {
  if (!timetable) return null;

  return (
    <div className="text-[11px] text-gray-900">
      <PrintLetterhead title={timetable.name} subtitle={timetable.class_name ?? undefined} />
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-11" />
          {periods.map((period) => (
            <col key={period} className={getPeriodTime(period)?.is_break ? "w-16" : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr className="bg-gray-100">
            <th className={`${cell} font-semibold`}>Day</th>
            {periods.map((period) => {
              const time = getPeriodTime(period);
              return (
                <th key={period} className={`${cell} font-semibold`}>
                  {time?.is_break ? "Break" : `P${period}`}
                  {time?.start_time && (
                    <div className="text-[9px] font-normal text-gray-600">
                      {time.start_time}
                      {time.end_time ? `–${time.end_time}` : ""}
                    </div>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day} className="break-inside-avoid">
              <th className={`${cell} bg-gray-100 font-semibold`}>{DAY_LABELS[day]}</th>
              {periods.map((period) => {
                if (getPeriodTime(period)?.is_break) {
                  return (
                    <td key={period} className={`${cell} bg-gray-50 text-[10px] text-gray-500`}>
                      Break
                    </td>
                  );
                }
                const entry = getCell(day, period);
                return (
                  <td key={period} className={cell}>
                    <div className="font-semibold">{entry?.subject_name ?? "—"}</div>
                    {entry?.teacher_name && <div className="text-[10px] text-gray-600">{entry.teacher_name}</div>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3">
        <span className="font-semibold">Class Teacher:</span> {timetable.class_teacher_name ?? "—"}
      </p>
    </div>
  );
}
