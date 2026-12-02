import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const dynamic = "force-dynamic";

export default async function JournalGuidelinesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ locale, settings }, user, journal] = await Promise.all([
    getSiteContext(),
    getHeaderUser(),
    prisma.journal.findUnique({ where: { slug } }),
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
        <h1 className="text-2xl font-bold text-[#0f2a57] border-b-2 border-[#0f2a57] pb-3">
          {t.guidelines} — {journal.abbreviation}
        </h1>
        <div
          className="rich-content max-w-none text-slate-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: journal.guidelinesHtml }}
        />
        <div className="pt-4">
          <Link
            href={`/submit?journal=${journal.slug}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a]"
          >
            <FileText className="w-4 h-4" />
            {t.submitArticle}
          </Link>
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
