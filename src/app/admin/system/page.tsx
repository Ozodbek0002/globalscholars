import { redirect } from "next/navigation";
import { getAdminShellContext } from "@/lib/admin";
import { getAdminTranslations } from "@/lib/i18n";
import { AdminShell } from "@/components/AdminShell";

export default async function AdminSystemPage() {
  const { user, locale, settings, journals, tasks } = await getAdminShellContext();
  if (!user.isSiteAdmin) redirect("/admin");
  const t = getAdminTranslations(locale);

  return (
    <AdminShell
      siteName={settings.siteName}
      locale={locale}
      user={user}
      journals={journals}
      tasks={tasks}
    >
      <div className="max-w-3xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0f2a57]">{t.systemInfo}</h1>
        <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-200 text-sm">
          <div className="px-5 py-3 flex justify-between">
            <span className="font-semibold text-slate-600">Platform</span>
            <span className="font-mono text-slate-900">Global Scholars Custom Publishing Platform v1.0</span>
          </div>
          <div className="px-5 py-3 flex justify-between">
            <span className="font-semibold text-slate-600">Framework</span>
            <span className="font-mono text-slate-900">Next.js 16 (App Router) + React 19</span>
          </div>
          <div className="px-5 py-3 flex justify-between">
            <span className="font-semibold text-slate-600">Runtime</span>
            <span className="font-mono text-slate-900">Node.js {process.version}</span>
          </div>
          <div className="px-5 py-3 flex justify-between">
            <span className="font-semibold text-slate-600">Database</span>
            <span className="font-mono text-slate-900">SQLite (WAL) + Prisma ORM 6</span>
          </div>
          <div className="px-5 py-3 flex justify-between">
            <span className="font-semibold text-slate-600">Active Theme</span>
            <span className="font-mono text-slate-900">{settings.themeName}</span>
          </div>
          <div className="px-5 py-3 flex justify-between">
            <span className="font-semibold text-slate-600">Anti-Spam Protection</span>
            <span className="font-mono text-emerald-700">Honeypot + Authenticated Submission</span>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
