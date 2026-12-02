import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const dynamic = "force-dynamic";

export default async function IssueArchivePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ locale, settings }, user, journal] = await Promise.all([
    getSiteContext(),
    getHeaderUser(),
    prisma.journal.findUnique({
      where: { slug },
      include: {
        issues: {
          where: { isPublished: true },
          orderBy: [{ year: "desc" }, { volume: "desc" }, { id: "desc" }],
          include: {
            _count: { select: { submissions: { where: { status: "PUBLISHED" } } } },
          },
        },
      },
    }),
  ]);

  if (!journal) notFound();
  const t = getTranslations(locale);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader
        siteName={settings.siteName}
        locale={locale}
        user={user}
        journalSlug={journal.slug}
        journalTitle={journal.name}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full">
        <h1 className="text-2xl font-bold text-[#0f2a57] border-b-2 border-[#0f2a57] pb-3 mb-6">
          {t.archives} — {journal.abbreviation}
        </h1>

        {journal.issues.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {journal.issues.map((issue) => (
              <Link
                key={issue.id}
                href={`/journals/${journal.slug}/issue/${issue.id}`}
                className="p-5 rounded-lg border border-slate-200 hover:border-[#0f2a57] hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0f2a57]">
                      <BookOpen className="w-4 h-4" />
                      {issue.title || `Vol. ${issue.volume} No. ${issue.number} (${issue.year})`}
                    </span>
                    {issue.isCurrent && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                        Current
                      </span>
                    )}
                  </div>
                  {issue.description && (
                    <p className="text-xs text-slate-600 mb-3">{issue.description}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {issue.publishedAt
                      ? new Date(issue.publishedAt).toISOString().slice(0, 10)
                      : issue.year}
                  </span>
                  <span className="font-semibold text-slate-700">
                    {issue._count.submissions} {t.articles.toLowerCase()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center border border-dashed border-slate-300 rounded-lg text-slate-500">
            Arxivda nashr etilgan sonlar yo&apos;q.
          </div>
        )}
      </main>

      <PublicFooter
        siteName={settings.siteName}
        contactName={journal.contactName}
        contactEmail={journal.contactEmail}
        contactPhone={journal.contactPhone}
      />
    </div>
  );
}
