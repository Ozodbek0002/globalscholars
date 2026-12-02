import { notFound } from "next/navigation";
import { Mail, MapPin, Phone, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHeaderUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export const dynamic = "force-dynamic";

export default async function JournalContactPage({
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
          {t.contact} — {journal.abbreviation}
        </h1>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#0f2a57]">{t.editorialSecretary}</h2>
          <div className="space-y-3 text-sm text-slate-700">
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-[#0f2a57]" />
              <span className="font-medium">{journal.contactName}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#0f2a57]" />
              <a href={`mailto:${journal.contactEmail}`} className="text-[#0f2a57] hover:underline">
                {journal.contactEmail}
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#0f2a57]" />
              <span>{journal.contactPhone}</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-[#0f2a57]" />
              <span>{journal.contactAddress}</span>
            </div>
          </div>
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
