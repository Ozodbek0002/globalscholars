import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { getAdminTranslations } from "@/lib/i18n";
import { AdminShell } from "@/components/AdminShell";
import { QuickSubmitClient } from "@/components/QuickSubmitClient";

export default async function JournalToolsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ user, locale, settings, journals, tasks }, journal] = await Promise.all([
    getAdminShellContext(),
    prisma.journal.findUnique({
      where: { slug },
      select: {
        id: true,
        abbreviation: true,
        issues: {
          orderBy: [{ year: "desc" }, { volume: "desc" }, { id: "desc" }],
          select: { id: true, title: true },
        },
      },
    }),
  ]);

  if (!journal) notFound();
  const t = getAdminTranslations(locale);

  return (
    <AdminShell
      siteName={settings.siteName}
      locale={locale}
      user={user}
      journals={journals}
      currentJournalSlug={slug}
      tasks={tasks}
    >
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-[#0f2a57]">
            {t.toolsTitle} — {journal.abbreviation}
          </h1>
          <a
            href={`/api/admin/stats/export?journal=${slug}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            {t.exportCsv}
          </a>
        </div>

        <QuickSubmitClient
          slug={slug}
          journalId={journal.id}
          issues={journal.issues}
          locale={locale}
        />
      </div>
    </AdminShell>
  );
}
