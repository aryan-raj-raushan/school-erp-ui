import { PrintLetterhead } from "@/components/print/PrintLetterhead";
import { formatMoney } from "@/lib/utils";
import type { SalaryStructureItem } from "@/services/salary.service";

const cell = "border border-gray-400 px-3 py-2";

interface PayslipDocumentProps {
  payPeriod: string;
  details: [label: string, value: string][];
  earnings: SalaryStructureItem[];
  deductions: SalaryStructureItem[];
  totalEarnings: number;
  totalDeductions: number;
  grossPaid: number;
  additionalDeduction: number;
  netPaid: number;
}

function SalaryItems({ title, items, total }: { title: string; items: SalaryStructureItem[]; total: number }) {
  return (
    <div className="border border-gray-400">
      <p className="border-b border-gray-400 bg-gray-100 px-3 py-2 font-semibold">{title}</p>
      <div className="space-y-1.5 px-3 py-2">
        {items.length === 0 && <p className="text-gray-600">None</p>}
        {items.map((item) => (
          <p key={item.id} className="flex justify-between gap-3">
            <span>{item.head_name}</span>
            <span>{formatMoney(item.default_amount)}</span>
          </p>
        ))}
        <p className="flex justify-between gap-3 border-t border-gray-300 pt-1.5 font-semibold">
          <span>Total</span>
          <span>{formatMoney(total)}</span>
        </p>
      </div>
    </div>
  );
}

export function PayslipDocument({
  payPeriod,
  details,
  earnings,
  deductions,
  totalEarnings,
  totalDeductions,
  grossPaid,
  additionalDeduction,
  netPaid,
}: PayslipDocumentProps) {
  return (
    <div className="text-[12px] text-gray-900">
      <PrintLetterhead title="Salary Payslip" subtitle={`Pay Period: ${payPeriod}`} />

      <div className="grid grid-cols-2 gap-x-8 gap-y-2">
        {details.map(([label, value]) => (
          <p key={label} className="flex gap-2">
            <span className="w-28 shrink-0 text-gray-600">{label}</span>
            <span className="font-semibold">{value}</span>
          </p>
        ))}
      </div>

      {(earnings.length > 0 || deductions.length > 0) && (
        <div className="mt-5 grid grid-cols-2 gap-4">
          <SalaryItems title="Earnings" items={earnings} total={totalEarnings} />
          <SalaryItems title="Deductions" items={deductions} total={totalDeductions} />
        </div>
      )}

      <table className="mt-5 w-full border-collapse">
        <tbody>
          <tr>
            <td className={cell}>Gross Salary</td>
            <td className={`${cell} text-right`}>{formatMoney(grossPaid)}</td>
          </tr>
          {additionalDeduction > 0 && (
            <tr>
              <td className={cell}>Additional Deduction</td>
              <td className={`${cell} text-right`}>− {formatMoney(additionalDeduction)}</td>
            </tr>
          )}
          <tr className="bg-gray-100 text-sm font-bold">
            <td className={cell}>Net Salary Paid</td>
            <td className={`${cell} text-right`}>{formatMoney(netPaid)}</td>
          </tr>
        </tbody>
      </table>

      <div className="mt-16 flex justify-between">
        {["Employee Signature", "Authorised Signatory"].map((label) => (
          <p key={label} className="w-44 border-t border-gray-500 pt-1 text-center text-gray-600">
            {label}
          </p>
        ))}
      </div>
      <p className="mt-8 text-center text-[10px] text-gray-500">
        This is a computer-generated payslip and does not require a physical signature.
      </p>
    </div>
  );
}
