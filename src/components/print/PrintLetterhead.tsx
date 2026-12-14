"use client";

import { useSchoolBrandStore } from "@/store/school.store";

interface PrintLetterheadProps {
  title: string;
  subtitle?: string;
}

export function PrintLetterhead({ title, subtitle }: PrintLetterheadProps) {
  const brand = useSchoolBrandStore((s) => s.brand);

  return (
    <div className="mb-4 flex items-center justify-center gap-4 border-b-2 border-gray-800 pb-3">
      {brand?.logo_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logo_url} alt="" className="h-12 w-12 shrink-0 object-contain" />
      )}
      <div className="text-center">
        {brand && <p className="text-lg font-bold uppercase tracking-wide text-gray-900">{brand.name}</p>}
        <p className="text-base font-semibold text-gray-900">{title}</p>
        {subtitle && <p className="text-xs text-gray-600">{subtitle}</p>}
      </div>
    </div>
  );
}
