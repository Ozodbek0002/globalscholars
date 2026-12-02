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

export default async function SingleIssuePage({
  params,
}: {
  params: Promise<{ slug: string; issueId: string }>;
}) {
  const { slug, issueId } = await params;
  const id = Number(issueId);
  if (Number.isNaN(id)) notFound();

  const [{ locale, settings }, user, journal, issue] = await Promise.all([
    getSiteContext(),
    getHeaderUser(),
    prisma.journal.findUnique({ where: { slug } }),
    prisma.issue.findUnique({
      where: { id },
      include: {
        submissions: {
          where: { status: "PUBLISHED" },
          orderBy: { id: "asc" },
        },
      },
    }),
  ]);

  if (!journal || !issue || issue.journalId !== journal.id) notFound();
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
        <div className="flex items-center justify-between border-b-2 border-[#0f2a57] pb-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0f2a57]">
              {issue.title || `Vol. ${issue.volume} No. ${issue.number} (${issue.year})`}
            </h1>
            {issue.publishedAt && (
              <p className="text-xs text-slate-500 mt-1">
                {t.published}: {new Date(issue.publishedAt).toISOString().slice(0, 10)}
              </p>
            )}
          </div>
          <Link
            href={`/journals/${journal.slug}/issue/archive`}
            className="text-sm font-semibold text-[#0f2a57] hover:underline"
          >
            ← {t.archives}
          </Link>
        </div>

        <div className="border border-slate-200 rounded-lg px-5 divide-y divide-slate-200">
          {issue.submissions.length > 0 ? (
            issue.submissions.map((sub) => (
              <ArticleListCard key={sub.id} journalSlug={journal.slug} article={sub} />
            ))
          ) : (
            <div className="py-8 text-center text-slate-500">
              Bu sonda maqolalar mavjud emas.
            </div>
          )}
        </div>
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
