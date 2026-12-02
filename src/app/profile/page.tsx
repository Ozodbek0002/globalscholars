import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getSiteContext } from "@/lib/site";
import { getRoleLabel, getTranslations } from "@/lib/i18n";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { ProfileForm } from "@/components/ProfileForm";

export default async function ProfilePage() {
  const [{ locale, settings }, user] = await Promise.all([
    getSiteContext(),
    getSessionUser(),
  ]);

  if (!user) {
    redirect("/login");
  }

  const t = getTranslations(locale);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader siteName={settings.siteName} locale={locale} user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
        <h1 className="text-2xl font-bold text-[#0f2a57] border-b-2 border-[#0f2a57] pb-3">
          {t.profile} — {user.username}
        </h1>

        <ProfileForm user={user} />

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
          <h2 className="text-base font-bold text-[#0f2a57] mb-3">
            {locale === "en"
              ? `Journal Roles (${user.journalRoles.length})`
              : locale === "ru"
                ? `Роли в журналах (${user.journalRoles.length})`
                : `Jurnallardagi rollar (${user.journalRoles.length})`}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {user.isSiteAdmin && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0f2a57] text-white text-xs font-semibold shadow-xs">
                {getRoleLabel("SITE_ADMIN", locale)}
              </span>
            )}
            {user.journalRoles.map((r) => (
              <span
                key={r.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-slate-200 text-xs shadow-xs"
              >
                <span className="font-bold text-[#0f2a57]">{r.journal.abbreviation}</span>
                <span className="text-slate-400">•</span>
                <span className="font-medium text-slate-700">
                  {getRoleLabel(r.role, locale)}
                </span>
              </span>
            ))}
          </div>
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
