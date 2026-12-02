import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { SubmitForm } from "@/components/SubmitForm";

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ journal?: string }>;
}) {
  const sp = await searchParams;
  const [{ locale, settings }, user, journals] = await Promise.all([
    getSiteContext(),
    getSessionUser(),
    prisma.journal.findMany({
      orderBy: { orderIndex: "asc" },
      include: { sections: { orderBy: { orderIndex: "asc" } } },
    }),
  ]);

  const t = getTranslations(locale);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader siteName={settings.siteName} locale={locale} user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full">
        <h1 className="text-2xl font-bold text-[#0f2a57] border-b-2 border-[#0f2a57] pb-3 mb-6">
          {t.submitArticle}
        </h1>

        {user ? (
          <SubmitForm
            journals={journals}
            defaultJournalSlug={sp.journal}
            userEmail={user.email}
            userName={`${user.givenName} ${user.familyName}`}
            userAffiliation={user.affiliation || ""}
          />
        ) : (
          <div className="p-8 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-4">
            <h2 className="text-lg font-semibold text-[#0f2a57]">
              Maqola yuborish uchun tizimga kiring
            </h2>
            <p className="text-sm text-slate-600">
              Yangi maqola topshirish va uning holatini kuzatib borish uchun avval hisobingizga
              kiring yoki ro&apos;yxatdan o&apos;ting.
            </p>
            <div className="flex justify-center gap-3">
              <Link
                href="/login"
                className="px-5 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a]"
              >
                {t.login}
              </Link>
              <Link
                href="/register"
                className="px-5 py-2 rounded-md border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                {t.register}
              </Link>
            </div>
          </div>
        )}
      </main>

      <PublicFooter
        siteName={settings.siteName}
        contactName={settings.contactName}
        contactEmail={settings.contactEmail}
      />
    </div>
  );
}
