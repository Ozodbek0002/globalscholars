import Link from "next/link";
import { ArrowRight, BookOpen, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { JournalCover } from "@/components/JournalCover";

export default async function HomePage() {
  const [{ locale, settings }, user, journals] = await Promise.all([
    getSiteContext(),
    getHeaderUser(),
    prisma.journal.findMany({
      orderBy: { orderIndex: "asc" },
      include: {
        issues: {
          where: { isPublished: true },
          orderBy: [{ year: "desc" }, { volume: "desc" }, { id: "desc" }],
          take: 1,
        },
        _count: {
          select: { submissions: { where: { status: "PUBLISHED" } } },
        },
      },
    }),
  ]);

  const t = getTranslations(locale);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader
        siteName={settings.siteName}
        locale={locale}
        user={user}
      />

      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-slate-50 to-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="max-w-3xl">
            <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#0f2a57] text-xs font-semibold tracking-wide uppercase mb-3 border border-blue-200">
              Open Access • Peer-Reviewed • CC BY 4.0
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold text-[#0f2a57] tracking-tight mb-3">
              {settings.siteName}
            </h1>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6">
              {t.siteSubtitle}. Xalqaro va respublika miqyosidagi ilmiy jurnallar hamda
              konferensiya to‘plamlarini nashr etish, taqrizlash va arxivlash tizimi.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] transition-colors shadow-sm"
              >
                <FileText className="w-4 h-4" />
                {t.submitArticle}
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white text-[#0f2a57] border border-slate-300 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                {t.search}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Hosted Journals Grid */}
      <main id="journals" className="max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex items-center justify-between border-b-2 border-[#0f2a57] pb-3 mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0f2a57]">
            {t.journals} ({journals.length})
          </h2>
          <span className="text-xs sm:text-sm text-slate-500">
            Global Scholars Publishing
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {journals.map((journal) => {
            const latestIssue = journal.issues[0];
            return (
              <article
                key={journal.id}
                className="flex flex-col sm:flex-row gap-5 p-5 rounded-lg border border-slate-200 bg-white hover:shadow-md hover:border-blue-300 transition-all"
              >
                <Link
                  href={`/journals/${journal.slug}`}
                  className="w-32 sm:w-36 shrink-0 mx-auto sm:mx-0 block"
                >
                  <JournalCover
                    abbreviation={journal.abbreviation}
                    name={journal.name}
                    issn={journal.issn}
                    color={journal.coverColor}
                  />
                </Link>

                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-semibold text-[#0f2a57] bg-blue-50 px-2 py-0.5 rounded">
                      {journal.abbreviation}
                    </span>
                    {journal.issn && <span>ISSN: {journal.issn}</span>}
                    <span>• {journal._count.submissions} {t.articles.toLowerCase()}</span>
                  </div>

                  <h3 className="text-lg font-bold text-[#0f2a57] leading-snug mb-2">
                    <Link
                      href={`/journals/${journal.slug}`}
                      className="hover:underline"
                    >
                      {journal.name}
                    </Link>
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
                    {journal.description}
                  </p>

                  <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/journals/${journal.slug}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#0f2a57] text-white text-xs font-semibold hover:bg-[#163b7a] transition-colors"
                    >
                      <span>{t.viewJournal}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {latestIssue && (
                      <Link
                        href={`/journals/${journal.slug}/issue/current`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#0f2a57]" />
                        <span>
                          {t.currentIssue}: {latestIssue.title}
                        </span>
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <PublicFooter
        siteName={settings.siteName}
        contactName={settings.contactName}
        contactEmail={settings.contactEmail}
      />
    </div>
  );
}
