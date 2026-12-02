import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, FileText, Info, Layers, Settings, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { getAdminTranslations } from "@/lib/i18n";
import { AdminShell } from "@/components/AdminShell";
import { AdminOverviewChart } from "@/components/AdminOverviewChart";

export default async function AdminHomePage() {
  const { user, locale, settings, journals, tasks } = await getAdminShellContext();
  const t = getAdminTranslations(locale);

  if (!user.isSiteAdmin) {
    const firstSlug = user.journalRoles[0]?.journal.slug || "ijsir";
    redirect(`/admin/journals/${firstSlug}/submissions`);
  }

  const [journalCount, submissionCount, publishedCount, userCount, journalMetrics] =
    await Promise.all([
      prisma.journal.count(),
      prisma.submission.count(),
      prisma.submission.count({ where: { status: "PUBLISHED" } }),
      prisma.user.count(),
      prisma.journal.findMany({
        orderBy: { orderIndex: "asc" },
        select: {
          abbreviation: true,
          name: true,
          submissions: {
            select: { status: true, abstractViews: true, fileViews: true },
          },
        },
      }),
    ]);

  const chartData = journalMetrics.map((j) => ({
    abbreviation: j.abbreviation,
    name: j.name,
    published: j.submissions.filter((s) => s.status === "PUBLISHED").length,
    views: j.submissions.reduce((acc, s) => acc + s.abstractViews, 0),
    downloads: j.submissions.reduce((acc, s) => acc + s.fileViews, 0),
  }));

  return (
    <AdminShell
      siteName={settings.siteName}
      locale={locale}
      user={user}
      journals={journals}
      tasks={tasks}
    >
      <div className="max-w-5xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#0f2a57]">{t.siteAdmin}</h1>
          <p className="text-sm text-slate-600 mt-1">{t.siteAdminSub}</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-lg border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase">{t.totalJournals}</div>
            <div className="text-2xl font-bold text-[#0f2a57] mt-1">{journalCount}</div>
          </div>
          <div className="bg-white p-5 rounded-lg border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase">{t.totalSubmissions}</div>
            <div className="text-2xl font-bold text-[#0f2a57] mt-1">{submissionCount}</div>
          </div>
          <div className="bg-white p-5 rounded-lg border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase">{t.publishedArticles}</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">{publishedCount}</div>
          </div>
          <div className="bg-white p-5 rounded-lg border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase">{t.registeredUsers}</div>
            <div className="text-2xl font-bold text-[#0f2a57] mt-1">{userCount}</div>
          </div>
        </div>

        {/* Cross-Journal Activity Chart */}
        <AdminOverviewChart data={chartData} locale={locale} />

        {/* Site Management */}
        <section className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0f2a57] border-b border-slate-200 pb-2">
            {t.siteManagement}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              href="/admin/journals"
              className="p-4 rounded-lg border border-slate-200 hover:border-[#0f2a57] hover:bg-slate-50 transition-all"
            >
              <Layers className="w-5 h-5 text-[#0f2a57] mb-2" />
              <div className="font-semibold text-sm text-slate-900">{t.hostedJournals}</div>
              <p className="text-xs text-slate-500 mt-1">{t.hostedJournalsDesc}</p>
            </Link>
            <Link
              href="/admin/settings"
              className="p-4 rounded-lg border border-slate-200 hover:border-[#0f2a57] hover:bg-slate-50 transition-all"
            >
              <Settings className="w-5 h-5 text-[#0f2a57] mb-2" />
              <div className="font-semibold text-sm text-slate-900">{t.siteSettings}</div>
              <p className="text-xs text-slate-500 mt-1">{t.siteSettingsDesc}</p>
            </Link>
            <Link
              href="/admin/system"
              className="p-4 rounded-lg border border-slate-200 hover:border-[#0f2a57] hover:bg-slate-50 transition-all"
            >
              <Info className="w-5 h-5 text-[#0f2a57] mb-2" />
              <div className="font-semibold text-sm text-slate-900">{t.systemInfo}</div>
              <p className="text-xs text-slate-500 mt-1">{t.systemInfoDesc}</p>
            </Link>
          </div>
        </section>

        {/* Quick Journal Dashboards */}
        <section className="bg-white rounded-lg border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0f2a57] border-b border-slate-200 pb-2">
            {t.journalDashboards}
          </h2>
          <div className="divide-y divide-slate-200">
            {journals.map((j) => (
              <div key={j.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-semibold text-sm text-[#0f2a57]">{j.abbreviation}</span>
                  <span className="text-sm text-slate-700 ml-2">— {j.name}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Link
                    href={`/admin/journals/${j.slug}/submissions`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#0f2a57] text-white font-medium hover:bg-[#163b7a]"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {t.submissions}
                  </Link>
                  <Link
                    href={`/admin/journals/${j.slug}/issues`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {t.issues}
                  </Link>
                  <Link
                    href={`/admin/journals/${j.slug}/users`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
                  >
                    <Users className="w-3.5 h-3.5" />
                    {t.usersRoles}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
