"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import {
  type AdminLocale,
  getAdminTranslations,
  getStageLabel,
  getStatusLabel,
} from "@/lib/i18n";

interface SubmissionRow {
  id: number;
  title: string;
  stage: string;
  status: string;
  authorsJson: string;
  submittedAt: string;
  issueTitle: string | null;
}

function getFirstAuthor(authorsJson: string) {
  try {
    const arr = JSON.parse(authorsJson);
    return Array.isArray(arr) && arr[0]?.name ? arr[0].name : "Unknown";
  } catch {
    return "Unknown";
  }
}

const STAGE_BADGE: Record<string, string> = {
  SUBMISSION: "bg-amber-50 text-amber-800 border-amber-200",
  REVIEW: "bg-blue-50 text-blue-800 border-blue-200",
  COPYEDITING: "bg-purple-50 text-purple-800 border-purple-200",
  PRODUCTION: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export function SubmissionsQueueClient({
  slug,
  submissions,
  locale,
}: {
  slug: string;
  submissions: SubmissionRow[];
  locale: AdminLocale;
}) {
  const t = getAdminTranslations(locale);
  const [tab, setTab] = useState<"active" | "archives">("active");
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("");

  const activeList = submissions.filter((s) => s.status === "QUEUED" || s.status === "SCHEDULED");
  const archiveList = submissions.filter((s) => s.status === "PUBLISHED" || s.status === "DECLINED");

  const baseList = tab === "active" ? activeList : archiveList;
  const filtered = baseList.filter((s) => {
    const matchesQ =
      !query ||
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      getFirstAuthor(s.authorsJson).toLowerCase().includes(query.toLowerCase()) ||
      String(s.id) === query;
    const matchesStage = !stageFilter || s.stage === stageFilter;
    return matchesQ && matchesStage;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#0f2a57]">{t.submissions}</h1>
        <Link
          href={`/submit?journal=${slug}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a]"
        >
          <Plus className="w-4 h-4" />
          {t.newSubmission}
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab("active")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            tab === "active"
              ? "border-[#0f2a57] text-[#0f2a57]"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          {t.allActive} ({activeList.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("archives")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            tab === "archives"
              ? "border-[#0f2a57] text-[#0f2a57]"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          {t.archives} ({archiveList.length})
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchSubPlaceholder}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
        >
          <option value="">{t.allStages}</option>
          <option value="SUBMISSION">{getStageLabel("SUBMISSION", locale)}</option>
          <option value="REVIEW">{getStageLabel("REVIEW", locale)}</option>
          <option value="COPYEDITING">{getStageLabel("COPYEDITING", locale)}</option>
          <option value="PRODUCTION">{getStageLabel("PRODUCTION", locale)}</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3 w-16">ID</th>
              <th className="px-4 py-3">{t.titleAndAuthor}</th>
              <th className="px-4 py-3">{t.stage}</th>
              <th className="px-4 py-3">{t.status}</th>
              <th className="px-4 py-3 text-right">{t.action}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  {t.noSubmissions}
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">#{s.id}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/journals/${slug}/submissions/${s.id}`}
                      className="font-semibold text-[#0f2a57] hover:underline line-clamp-1"
                    >
                      {s.title}
                    </Link>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {getFirstAuthor(s.authorsJson)} • {s.submittedAt.slice(0, 10)}
                      {s.issueTitle ? ` • ${s.issueTitle}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold border ${
                        STAGE_BADGE[s.stage] || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {getStageLabel(s.stage, locale)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">
                    {getStatusLabel(s.status, locale)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/journals/${slug}/submissions/${s.id}`}
                      className="px-3 py-1 rounded border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {t.view}
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
