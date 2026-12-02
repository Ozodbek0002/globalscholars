"use client";

import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { type AdminLocale, getAdminTranslations } from "@/lib/i18n";

interface JournalChartItem {
  abbreviation: string;
  name: string;
  published: number;
  views: number;
  downloads: number;
}

export function AdminOverviewChart({
  data,
  locale,
}: {
  data: JournalChartItem[];
  locale: AdminLocale;
}) {
  const t = getAdminTranslations(locale);
  const [hovered, setHovered] = useState<number | null>(null);
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.views, d.downloads)));

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <h2 className="text-lg font-bold text-[#0f2a57] flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          {t.portalOverviewChart}
        </h2>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="w-3 h-3 rounded-xs bg-[#0f2a57]" />
            {t.abstractViews}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="w-3 h-3 rounded-xs bg-emerald-500" />
            {t.pdfDownloads}
          </span>
        </div>
      </div>

      <div className="pt-4">
        <div className="h-52 flex items-end justify-around gap-2 sm:gap-4 border-b border-slate-200 pb-2">
          {data.map((item, idx) => {
            const vH = Math.max(8, Math.round((item.views / maxVal) * 165));
            const dH = Math.max(8, Math.round((item.downloads / maxVal) * 165));
            return (
              <div
                key={item.abbreviation}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                className="relative flex-1 flex flex-col items-center"
              >
                {hovered === idx && (
                  <div className="absolute -top-14 z-10 bg-slate-900 text-white text-[11px] px-2.5 py-1.5 rounded shadow-lg whitespace-nowrap pointer-events-none">
                    <div className="font-semibold">{item.abbreviation}</div>
                    <div>
                      {item.published} art • {item.views} views • {item.downloads} PDF
                    </div>
                  </div>
                )}
                <div className="flex items-end gap-1 h-[170px]">
                  <div
                    className="w-3.5 sm:w-5 bg-[#0f2a57] hover:bg-blue-700 rounded-t transition-all"
                    style={{ height: `${vH}px` }}
                  />
                  <div
                    className="w-3.5 sm:w-5 bg-emerald-500 hover:bg-emerald-600 rounded-t transition-all"
                    style={{ height: `${dH}px` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-around gap-2 sm:gap-4 pt-2">
          {data.map((item) => (
            <div
              key={item.abbreviation}
              className="flex-1 text-center text-[11px] font-semibold text-slate-700 truncate"
              title={item.name}
            >
              {item.abbreviation}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
