import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { JournalCover } from "@/components/JournalCover";
import { ArticleListCard } from "@/components/ArticleListCard";

export const dynamic = "force-dynamic";

export default async function JournalHomePage({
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
          orderBy: [{ isCurrent: "desc" }, { year: "desc" }, { volume: "desc" }, { id: "desc" }],
          take: 1,
          include: {
            submissions: {
              where: { status: "PUBLISHED" },
              orderBy: { id: "asc" },
            },
          },
        },
      },
    }),
  ]);

  if (!journal) notFound();
  const t = getTranslations(locale);
  const currentIssue = journal.issues[0];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader
        siteName={settings.siteName}
        locale={locale}
        user={user}
        journalSlug={journal.slug}
        journalTitle={journal.name}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-10">
        {/* Journal Intro Section */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start bg-slate-50 border border-slate-200 rounded-lg p-6">
          <div className="w-40 mx-auto md:mx-0 md:w-full max-w-[190px]">
            <JournalCover
              abbreviation={journal.abbreviation}
              name={journal.name}
              issn={journal.issn}
              color={journal.coverColor}
            />
          </div>

          <div className="md:col-span-3 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded bg-[#0f2a57] text-white font-semibold">
                {journal.abbreviation}
              </span>
              {journal.issn && (
                <span className="px-2.5 py-0.5 rounded bg-white border border-slate-300 text-slate-700 font-medium">
                  ISSN: {journal.issn}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium">
                {journal.licenseType}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2a57]">
              {journal.name}
            </h1>
            <p className="text-slate-600 leading-relaxed">{journal.description}</p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/journals/${journal.slug}/guidelines`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                {t.guidelines}
              </Link>
              <Link
                href={`/submit?journal=${journal.slug}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white border border-[#0f2a57] text-[#0f2a57] text-sm font-semibold hover:bg-blue-50 transition-colors"
              >
                <FileText className="w-4 h-4" />
                {t.submitArticle}
              </Link>
            </div>
          </div>
        </section>

        {/* Current Issue Section */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0f2a57] pb-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-[#0f2a57]">
                {t.currentIssue}
                {currentIssue ? `: ${currentIssue.title}` : ""}
              </h2>
              {currentIssue?.publishedAt && (
                <p className="text-xs text-slate-500 mt-0.5">
                  {t.published}: {new Date(currentIssue.publishedAt).toISOString().slice(0, 10)}
                </p>
              )}
            </div>
            <Link
              href={`/journals/${journal.slug}/issue/archive`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f2a57] hover:underline"
            >
              <span>{t.viewAllIssues}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {currentIssue && currentIssue.submissions.length > 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg px-5 divide-y divide-slate-200">
              {currentIssue.submissions.map((sub) => (
                <ArticleListCard
                  key={sub.id}
                  journalSlug={journal.slug}
                  article={sub}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center border border-dashed border-slate-300 rounded-lg text-slate-500">
              Hozircha bu sonda nashr etilgan maqolalar yo&apos;q.
            </div>
          )}
        </section>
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
