"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  FileText,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  type AdminLocale,
  getAdminTranslations,
  getRoleLabel,
  getStageLabel,
  getStatusLabel,
} from "@/lib/i18n";

interface SubmissionStatItem {
  id: number;
  title: string;
  stage: string;
  status: string;
  abstractViews: number;
  fileViews: number;
  submittedAt: string;
  issueTitle: string | null;
}

interface RoleStatItem {
  role: string;
}

interface IssueTrendItem {
  label: string;
  articles: number;
  views: number;
  downloads: number;
}

export function JournalStatsClient({
  slug,
  abbreviation,
  locale,
  submissions,
  roles,
  issueTrends,
}: {
  slug: string;
  abbreviation: string;
  locale: AdminLocale;
  submissions: SubmissionStatItem[];
  roles: RoleStatItem[];
  issueTrends: IssueTrendItem[];
}) {
  const t = getAdminTranslations(locale);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"total" | "views" | "downloads">("total");
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const totalSubmissions = submissions.length;
  const publishedList = submissions.filter((s) => s.status === "PUBLISHED");
  const declinedCount = submissions.filter((s) => s.status === "DECLINED").length;
  const activeList = submissions.filter(
    (s) => s.status === "QUEUED" || s.status === "SCHEDULED"
  );

  const totalAbstractViews = submissions.reduce((sum, s) => sum + s.abstractViews, 0);
  const totalFileViews = submissions.reduce((sum, s) => sum + s.fileViews, 0);

  const acceptanceRate =
    totalSubmissions > 0 ? Math.round((publishedList.length / totalSubmissions) * 100) : 0;
  const avgViews =
    publishedList.length > 0 ? Math.round(totalAbstractViews / publishedList.length) : 0;
  const conversionRate =
    totalAbstractViews > 0 ? Math.round((totalFileViews / totalAbstractViews) * 100) : 0;

  // Stage + Status distribution for Donut & Progress bars
  const segments = useMemo(() => {
    const items = [
      {
        key: "SUBMISSION",
        label: getStageLabel("SUBMISSION", locale),
        count: activeList.filter((s) => s.stage === "SUBMISSION").length,
        color: "#f59e0b",
      },
      {
        key: "REVIEW",
        label: getStageLabel("REVIEW", locale),
        count: activeList.filter((s) => s.stage === "REVIEW").length,
        color: "#3b82f6",
      },
      {
        key: "COPYEDITING",
        label: getStageLabel("COPYEDITING", locale),
        count: activeList.filter((s) => s.stage === "COPYEDITING").length,
        color: "#8b5cf6",
      },
      {
        key: "PRODUCTION",
        label: getStageLabel("PRODUCTION", locale),
        count: activeList.filter((s) => s.stage === "PRODUCTION").length,
        color: "#06b6d4",
      },
      {
        key: "PUBLISHED",
        label: getStatusLabel("PUBLISHED", locale),
        count: publishedList.length,
        color: "#10b981",
      },
      {
        key: "DECLINED",
        label: getStatusLabel("DECLINED", locale),
        count: declinedCount,
        color: "#ef4444",
      },
    ];
    return items;
  }, [activeList, publishedList.length, declinedCount, locale]);

  // SVG Donut geometry
  const donutTotal = segments.reduce((acc, s) => acc + s.count, 0) || 1;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const donutSlices = segments.reduce<
    { key: string; label: string; count: number; color: string; dash: number; offset: number }[]
  >((acc, seg) => {
    const prevDashSum = acc.reduce((sum, item) => sum + item.dash, 0);
    const dash = (seg.count / donutTotal) * circumference;
    acc.push({
      ...seg,
      dash,
      offset: prevDashSum,
    });
    return acc;
  }, []);

  // Role distribution
  const roleCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of roles) {
      map.set(r.role, (map.get(r.role) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([role, count]) => ({ role, label: getRoleLabel(role, locale), count }))
      .sort((a, b) => b.count - a.count);
  }, [roles, locale]);

  // Top articles
  const topArticles = useMemo(() => {
    return [...submissions]
      .sort((a, b) => b.abstractViews + b.fileViews - (a.abstractViews + a.fileViews))
      .slice(0, 5);
  }, [submissions]);

  const maxArticleScore = Math.max(
    1,
    ...topArticles.map((a) => Math.max(a.abstractViews, a.fileViews))
  );

  const maxTrendMetric = Math.max(
    1,
    ...issueTrends.map((item) => Math.max(item.views, item.downloads))
  );

  // Filtered & sorted table rows
  const tableRows = useMemo(() => {
    return submissions
      .filter((s) => !search || s.title.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === "views") return b.abstractViews - a.abstractViews;
        if (sortBy === "downloads") return b.fileViews - a.fileViews;
        return b.abstractViews + b.fileViews - (a.abstractViews + a.fileViews);
      });
  }, [submissions, search, sortBy]);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0f2a57]">
            {t.statsTitle} — {abbreviation}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {locale === "en"
              ? "Visual analytics of editorial workflow, readership, and downloads"
              : "Tahririyat jarayoni, o'quvchilar faolligi va yuklab olishlar bo'yicha vizual tahlil"}
          </p>
        </div>
        <a
          href={`/api/admin/stats/export?journal=${slug}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] shadow-xs"
        >
          <Download className="w-4 h-4" />
          {t.exportCsv}
        </a>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>{t.totalSubmissions}</span>
            <FileText className="w-4 h-4 text-[#0f2a57]" />
          </div>
          <div className="text-3xl font-bold text-[#0f2a57] mt-2">{totalSubmissions}</div>
          <div className="text-xs text-slate-500 mt-1">
            {t.allActive}: <strong className="text-slate-700">{activeList.length}</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>{t.publishedArticles}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-emerald-700 mt-2">{publishedList.length}</div>
          <div className="text-xs text-slate-500 mt-1">
            {t.acceptanceRate}: <strong className="text-emerald-700">{acceptanceRate}%</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>{t.abstractViews}</span>
            <Eye className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-[#0f2a57] mt-2">{totalAbstractViews}</div>
          <div className="text-xs text-slate-500 mt-1">
            {t.avgViews}: <strong className="text-slate-700">{avgViews}</strong>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>{t.pdfDownloads}</span>
            <FileDown className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-3xl font-bold text-indigo-700 mt-2">{totalFileViews}</div>
          <div className="text-xs text-slate-500 mt-1">
            {t.pdfConversion}: <strong className="text-indigo-700">{conversionRate}%</strong>
          </div>
        </div>
      </div>

      {/* Charts Row 1: Donut Stage Distribution + Issue Engagement Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart: Workflow & Status Breakdown */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0f2a57] flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              {t.stageDistribution}
            </h2>
            <span className="text-xs text-slate-500">
              {t.total}: {totalSubmissions}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="18"
                />
                {donutSlices.map(
                  (slice) =>
                    slice.count > 0 && (
                      <circle
                        key={slice.key}
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth={hoveredSegment === slice.key ? "22" : "18"}
                        strokeDasharray={`${slice.dash} ${circumference - slice.dash}`}
                        strokeDashoffset={-slice.offset}
                        className="transition-all duration-200 cursor-pointer"
                        onMouseEnter={() => setHoveredSegment(slice.key)}
                        onMouseLeave={() => setHoveredSegment(null)}
                      />
                    )
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-2xl font-bold text-[#0f2a57]">
                  {hoveredSegment
                    ? segments.find((s) => s.key === hoveredSegment)?.count ?? 0
                    : totalSubmissions}
                </span>
                <span className="text-[10px] text-slate-500 max-w-[80px] truncate px-1">
                  {hoveredSegment
                    ? segments.find((s) => s.key === hoveredSegment)?.label
                    : t.total}
                </span>
              </div>
            </div>

            {/* Legend & Progress Bars */}
            <div className="flex-1 w-full space-y-2.5">
              {segments.map((seg) => {
                const pct =
                  totalSubmissions > 0 ? Math.round((seg.count / totalSubmissions) * 100) : 0;
                return (
                  <div
                    key={seg.key}
                    onMouseEnter={() => setHoveredSegment(seg.key)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    className={`p-1.5 rounded transition-colors cursor-default ${
                      hoveredSegment === seg.key ? "bg-slate-50" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: seg.color }}
                        />
                        {seg.label}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {seg.count} <span className="text-slate-400 font-normal">({pct}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: seg.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chart 2: Issue / Trend Activity Bar Chart */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0f2a57] flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              {t.issueActivityChart}
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0f2a57]" />
                {t.abstractViews}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                {t.pdfDownloads}
              </span>
            </div>
          </div>

          {issueTrends.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-slate-400 border border-dashed border-slate-200 rounded">
              {t.noSubmissions}
            </div>
          ) : (
            <div className="pt-4">
              <div className="h-48 flex items-end justify-around gap-3 border-b border-slate-200 pb-2 px-2">
                {issueTrends.map((item, idx) => {
                  const viewsH = Math.max(6, Math.round((item.views / maxTrendMetric) * 150));
                  const dlH = Math.max(6, Math.round((item.downloads / maxTrendMetric) * 150));
                  return (
                    <div
                      key={item.label}
                      onMouseEnter={() => setHoveredBar(idx)}
                      onMouseLeave={() => setHoveredBar(null)}
                      className="relative flex-1 max-w-[100px] flex flex-col items-center group"
                    >
                      {/* Tooltip */}
                      {hoveredBar === idx && (
                        <div className="absolute -top-14 z-10 bg-slate-900 text-white text-[11px] px-2.5 py-1.5 rounded shadow-lg whitespace-nowrap pointer-events-none">
                          <div className="font-semibold">{item.label}</div>
                          <div>
                            Views: {item.views} | PDF: {item.downloads}
                          </div>
                        </div>
                      )}
                      <div className="flex items-end gap-1.5 h-[155px]">
                        <div
                          className="w-5 sm:w-6 bg-[#0f2a57] hover:bg-[#1e40af] rounded-t transition-all duration-300"
                          style={{ height: `${viewsH}px` }}
                          title={`${t.abstractViews}: ${item.views}`}
                        />
                        <div
                          className="w-5 sm:w-6 bg-emerald-500 hover:bg-emerald-600 rounded-t transition-all duration-300"
                          style={{ height: `${dlH}px` }}
                          title={`${t.pdfDownloads}: ${item.downloads}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-around gap-3 pt-2 px-2">
                {issueTrends.map((item) => (
                  <div
                    key={item.label}
                    className="flex-1 max-w-[100px] text-center text-[11px] font-medium text-slate-600 truncate"
                    title={item.label}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2: Top Articles Horizontal Bar Chart + Users Roles Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[#0f2a57]">{t.topArticlesChart}</h2>
          {topArticles.length === 0 ? (
            <p className="text-sm text-slate-500">{t.noSubmissions}</p>
          ) : (
            <div className="space-y-4">
              {topArticles.map((art) => {
                const viewPct = Math.round((art.abstractViews / maxArticleScore) * 100);
                const dlPct = Math.round((art.fileViews / maxArticleScore) * 100);
                return (
                  <div key={art.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-4">
                      <span className="font-semibold text-slate-800 truncate">{art.title}</span>
                      <span className="text-slate-500 shrink-0 font-mono">
                        {art.abstractViews} / {art.fileViews}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0f2a57] rounded-full"
                          style={{ width: `${Math.max(2, viewPct)}%` }}
                        />
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${Math.max(2, dlPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Users & Roles Chart */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[#0f2a57] flex items-center gap-2">
            <Users className="w-4 h-4" />
            {t.rolesBreakdownChart}
          </h2>
          {roleCounts.length === 0 ? (
            <p className="text-sm text-slate-500">-</p>
          ) : (
            <div className="space-y-3">
              {roleCounts.map((item) => {
                const pct = Math.round((item.count / Math.max(1, roles.length)) * 100);
                return (
                  <div key={item.role} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.label}</span>
                      <span className="font-bold text-[#0f2a57]">{item.count}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Articles Usage Searchable & Sortable Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#0f2a57]">{t.articlesUsage}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchSubPlaceholder}
                className="pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs bg-white w-56"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "total" | "views" | "downloads")}
              className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
            >
              <option value="total">{t.sortByTotal}</option>
              <option value="views">{t.sortByViews}</option>
              <option value="downloads">{t.sortByDownloads}</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">{t.titleAndAuthor}</th>
                <th className="px-4 py-3">{t.stage}</th>
                <th className="px-4 py-3">{t.abstractViews}</th>
                <th className="px-4 py-3">{t.pdfDownloads}</th>
                <th className="px-4 py-3">{t.total}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {tableRows.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900 line-clamp-1">{s.title}</div>
                    {s.issueTitle && (
                      <div className="text-xs text-slate-500">{s.issueTitle}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-600">
                    {getStageLabel(s.stage, locale)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{s.abstractViews}</td>
                  <td className="px-4 py-3 text-slate-600">{s.fileViews}</td>
                  <td className="px-4 py-3 font-bold text-[#0f2a57]">
                    {s.abstractViews + s.fileViews}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
