import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const dynamic = "force-dynamic";

export default async function JournalEditorialTeamPage({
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full">
        <h1 className="text-2xl font-bold text-[#0f2a57] border-b-2 border-[#0f2a57] pb-3 mb-6">
          {t.editorialTeam} — {journal.abbreviation}
        </h1>
        <div
          className="rich-content max-w-none text-slate-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: journal.editorialTeamHtml }}
        />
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
