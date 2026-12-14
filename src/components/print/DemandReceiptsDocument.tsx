import { PrintLetterhead } from "@/components/print/PrintLetterhead";
import { formatDate, formatMoney } from "@/lib/utils";
import type { DemandReceiptStudent } from "@/services/fees.service";

const cell = "border border-gray-400 px-2 py-1.5";
const COLUMNS = ["Fee", "Month", "Total", "Late Fine", "Paid", "Due", "Due Date"];

/** One self-contained receipt per student, so the sheet can be cut and handed out. */
export function DemandReceiptsDocument({ receipts }: { receipts: DemandReceiptStudent[] }) {
  return (
    <div className="text-[11px] text-gray-900">
      {receipts.map((student) => (
        <section key={student.student_id} className="mb-6 break-inside-avoid border border-gray-400 p-4">
          <PrintLetterhead title="Fee Demand Receipt" />
          <div className="mb-3 grid grid-cols-2 gap-x-6 gap-y-1">
            <p>
              <span className="text-gray-600">Student:</span> <b>{student.student_name}</b>
            </p>
            <p>
              <span className="text-gray-600">Father:</span> {student.father_name ?? "—"}
            </p>
            <p>
              <span className="text-gray-600">Admission No.:</span> {student.admission_number ?? "—"}
            </p>
            <p>
              <span className="text-gray-600">Roll No.:</span> {student.roll_no ?? "—"}
            </p>
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                {COLUMNS.map((column) => (
                  <th key={column} className={`${cell} font-semibold`}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {student.bills.map((bill, index) => (
                <tr key={index} className="break-inside-avoid">
                  <td className={`${cell} font-medium`}>{bill.fee_type_name}</td>
                  <td className={cell}>{bill.bill_month ?? "—"}</td>
                  <td className={cell}>{formatMoney(bill.total_amount)}</td>
                  <td className={cell}>{formatMoney(bill.late_fine_amount)}</td>
                  <td className={cell}>{formatMoney(bill.paid_amount)}</td>
                  <td className={`${cell} font-semibold`}>{formatMoney(bill.due_amount)}</td>
                  <td className={cell}>{formatDate(bill.due_date) || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-right text-sm font-bold">Total Due: {formatMoney(student.total_due)}</p>
        </section>
      ))}
    </div>
  );
}
