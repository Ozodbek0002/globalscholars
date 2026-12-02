import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Calendar, Eye, FileDown, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { parseAuthors } from "@/components/ArticleListCard";
import { CopyCiteButton } from "@/components/CopyCiteButton";

export const dynamic = "force-dynamic";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string; articleId: string }>;
}) {
  const { slug, articleId } = await params;
  const id = Number(articleId);
  if (Number.isNaN(id)) notFound();

  const [{ locale, settings }, user, article] = await Promise.all([
    getSiteContext(),
    getHeaderUser(),
    prisma.submission.findUnique({
      where: { id },
      include: {
        journal: true,
        issue: true,
        section: true,
      },
    }),
  ]);

  if (!article || article.journal.slug !== slug || article.status !== "PUBLISHED") {
    notFound();
  }

  // Increment abstract view count after sending response
  after(async () => {
    await prisma.submission.update({
      where: { id: article.id },
      data: { abstractViews: { increment: 1 } },
    });
  });

  const t = getTranslations(locale);
  const authors = parseAuthors(article.authorsJson);
  const pubDate = article.publishedAt
    ? new Date(article.publishedAt).toISOString().slice(0, 10)
    : "2026";
  const citationText = `${authors.map((a) => a.name).join(", ")} (${pubDate.slice(0, 4)}). ${article.title}. ${article.journal.name}, ${article.issue?.title || ""}${article.pages ? `, pp. ${article.pages}` : ""}.`;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader
        siteName={settings.siteName}
        locale={locale}
        user={user}
        journalSlug={article.journal.slug}
        journalTitle={article.journal.name}
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Article Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
            <Link href={`/journals/${article.journal.slug}`} className="text-[#0f2a57] font-semibold hover:underline">
              {article.journal.abbreviation}
            </Link>
            <span>/</span>
            {article.issue && (
              <>
                <Link
                  href={`/journals/${article.journal.slug}/issue/${article.issue.id}`}
                  className="hover:underline"
                >
                  {article.issue.title}
                </Link>
                <span>/</span>
              </>
            )}
            <span>{article.section?.title || "Articles"}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2a57] leading-snug">
            {article.title}
          </h1>

          {/* Authors */}
          <div className="space-y-2 border-l-4 border-[#0f2a57] pl-4 py-1">
            {authors.map((author, idx) => (
              <div key={idx} className="text-sm">
                <span className="font-semibold text-slate-900">{author.name}</span>
                {author.affiliation && (
                  <span className="text-slate-500"> — {author.affiliation}</span>
                )}
                {author.orcid && (
                  <span className="ml-2 text-xs text-emerald-700 font-mono">
                    ORCID: {author.orcid}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Keywords */}
          {article.keywords && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <Tag className="w-3.5 h-3.5" />
                {t.keywords}:
              </span>
              {article.keywords.split(",").map((kw, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                >
                  {kw.trim()}
                </span>
              ))}
            </div>
          )}

          {/* Abstract */}
          <section className="space-y-2 pt-2">
            <h2 className="text-lg font-bold text-[#0f2a57] border-b border-slate-200 pb-1">
              {t.abstract}
            </h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {article.abstract}
            </p>
          </section>

          {/* References */}
          {article.referencesText && (
            <section className="space-y-2 pt-2">
              <h2 className="text-lg font-bold text-[#0f2a57] border-b border-slate-200 pb-1">
                {t.references}
              </h2>
              <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded border border-slate-200">
                {article.referencesText}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar: PDF, Metadata, Citation, License */}
        <aside className="space-y-5">
          {article.pdfUrl && (
            <div className="p-5 rounded-lg border border-slate-200 bg-slate-50">
              <a
                href={`/api/articles/${article.id}/pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#0f2a57] text-white font-semibold text-sm hover:bg-[#163b7a] transition-colors shadow-sm"
              >
                <FileDown className="w-4 h-4" />
                {t.downloadPdf}
              </a>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {article.abstractViews + 1} views
                </span>
                <span>{article.fileViews} PDF downloads</span>
              </div>
            </div>
          )}

          <div className="p-5 rounded-lg border border-slate-200 space-y-3 text-sm">
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar className="w-4 h-4 text-[#0f2a57]" />
              <span>
                <strong>{t.published}:</strong> {pubDate}
              </span>
            </div>
            {article.issue && (
              <div>
                <strong>Issue:</strong>{" "}
                <Link
                  href={`/journals/${article.journal.slug}/issue/${article.issue.id}`}
                  className="text-[#0f2a57] hover:underline"
                >
                  {article.issue.title}
                </Link>
              </div>
            )}
            {article.pages && (
              <div>
                <strong>Pages:</strong> {article.pages}
              </div>
            )}
          </div>

          {/* How to Cite */}
          <div className="p-5 rounded-lg border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0f2a57]">{t.howToCite}</h3>
              <CopyCiteButton text={citationText} />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded border border-slate-200">
              {citationText}
            </p>
          </div>

          {/* License */}
          <div className="p-5 rounded-lg border border-slate-200 space-y-2 text-xs text-slate-600">
            <h3 className="text-sm font-bold text-[#0f2a57]">{t.license}</h3>
            <p>
              Copyright (c) {pubDate.slice(0, 4)} {article.journal.copyrightHolder}. This work is
              licensed under a{" "}
              <span className="font-semibold text-slate-800">{article.journal.licenseType}</span>{" "}
              International License.
            </p>
          </div>
        </aside>
      </main>

      <PublicFooter
        siteName={settings.siteName}
        contactName={article.journal.contactName}
        contactEmail={article.journal.contactEmail}
        contactPhone={article.journal.contactPhone}
      />
    </div>
  );
}
