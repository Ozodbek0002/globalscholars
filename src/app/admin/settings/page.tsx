import { redirect } from "next/navigation";
import { getAdminShellContext } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { AdminSettingsClient } from "@/components/AdminSettingsClient";

export default async function AdminSettingsPage() {
  const { user, locale, settings, journals, tasks } = await getAdminShellContext();
  if (!user.isSiteAdmin) redirect("/admin");

  return (
    <AdminShell
      siteName={settings.siteName}
      locale={locale}
      user={user}
      journals={journals}
      tasks={tasks}
    >
      <AdminSettingsClient settings={settings} locale={locale} />
    </AdminShell>
  );
}
