import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ArticleListCard } from "@/components/ArticleListCard";

export const dynamic = "force-dynamic";

export default async function CurrentIssuePage({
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0f2a57] pb-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0f2a57]">
              {t.currentIssue} {currentIssue ? `— ${currentIssue.title}` : ""}
            </h1>
            {currentIssue?.publishedAt && (
              <p className="text-xs text-slate-500 mt-1">
                {t.published}: {new Date(currentIssue.publishedAt).toISOString().slice(0, 10)}
              </p>
            )}
          </div>
          <Link
            href={`/journals/${journal.slug}/issue/archive`}
            className="text-sm font-semibold text-[#0f2a57] hover:underline"
          >
            {t.archives} →
          </Link>
        </div>

        {currentIssue && currentIssue.submissions.length > 0 ? (
          <div className="border border-slate-200 rounded-lg px-5 divide-y divide-slate-200">
            {currentIssue.submissions.map((sub) => (
              <ArticleListCard key={sub.id} journalSlug={journal.slug} article={sub} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center border border-dashed border-slate-300 rounded-lg text-slate-500">
            Joriy sonda maqolalar topilmadi.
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
