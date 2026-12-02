import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ArticleListCard } from "@/components/ArticleListCard";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; journal?: string; author?: string; year?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const journalFilter = (sp.journal || "").trim();
  const authorFilter = (sp.author || "").trim();
  const yearFilter = sp.year ? Number(sp.year) : undefined;

  const [{ locale, settings }, user, journals] = await Promise.all([
    getSiteContext(),
    getHeaderUser(),
    prisma.journal.findMany({ orderBy: { orderIndex: "asc" } }),
  ]);

  const t = getTranslations(locale);

  const whereConditions: Record<string, unknown> = {
    status: "PUBLISHED",
  };

  if (journalFilter) {
    whereConditions.journal = { slug: journalFilter };
  }

  if (q) {
    whereConditions.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { abstract: { contains: q, mode: "insensitive" } },
      { keywords: { contains: q, mode: "insensitive" } },
    ];
  }

  if (authorFilter) {
    whereConditions.authorsJson = { contains: authorFilter, mode: "insensitive" };
  }

  if (yearFilter && !Number.isNaN(yearFilter)) {
    whereConditions.publishedAt = {
      gte: new Date(`${yearFilter}-01-01`),
      lte: new Date(`${yearFilter}-12-31`),
    };
  }

  const results = await prisma.submission.findMany({
    where: whereConditions,
    include: {
      journal: { select: { slug: true, abbreviation: true, name: true } },
      issue: { select: { title: true } },
    },
    orderBy: { publishedAt: "desc" },
    take: 50,
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader siteName={settings.siteName} locale={locale} user={user} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full space-y-8">
        <h1 className="text-2xl font-bold text-[#0f2a57] border-b-2 border-[#0f2a57] pb-3">
          {t.search}
        </h1>

        <form method="GET" action="/search" className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder={t.searchPlaceholder}
              className="flex-1 px-4 py-2.5 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0f2a57]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
            >
              <SearchIcon className="w-4 h-4" />
              {t.search}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              name="journal"
              defaultValue={journalFilter}
              className="px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
            >
              <option value="">{t.allJournals}</option>
              {journals.map((j) => (
                <option key={j.id} value={j.slug}>
                  {j.abbreviation} — {j.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              name="author"
              defaultValue={authorFilter}
              placeholder="Muallif / Author..."
              className="px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
            />

            <input
              type="number"
              name="year"
              defaultValue={yearFilter || ""}
              placeholder="Yil / Year (e.g. 2026)"
              className="px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
            />
          </div>
        </form>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#0f2a57]">
              {t.searchResults} ({results.length})
            </h2>
            {(q || journalFilter || authorFilter || yearFilter) && (
              <Link href="/search" className="text-xs text-[#0f2a57] hover:underline">
                Filtrlarni tozalash
              </Link>
            )}
          </div>

          {results.length > 0 ? (
            <div className="border border-slate-200 rounded-lg px-5 divide-y divide-slate-200">
              {results.map((item) => (
                <div key={item.id}>
                  <div className="pt-3 text-xs text-slate-500">
                    <Link
                      href={`/journals/${item.journal.slug}`}
                      className="font-semibold text-[#0f2a57] hover:underline"
                    >
                      {item.journal.abbreviation}
                    </Link>
                    {item.issue && <span> • {item.issue.title}</span>}
                  </div>
                  <ArticleListCard journalSlug={item.journal.slug} article={item} />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center border border-dashed border-slate-300 rounded-lg text-slate-500">
              {t.noResults}
            </div>
          )}
        </section>
      </main>

      <PublicFooter
        siteName={settings.siteName}
        contactName={settings.contactName}
        contactEmail={settings.contactEmail}
      />
    </div>
  );
}
