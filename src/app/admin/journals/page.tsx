import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { AdminJournalsClient } from "@/components/AdminJournalsClient";

export default async function AdminJournalsPage() {
  const { user, locale, settings, journals, tasks } = await getAdminShellContext();
  if (!user.isSiteAdmin) redirect("/admin");

  const fullJournals = await prisma.journal.findMany({
    orderBy: { orderIndex: "asc" },
    include: {
      _count: { select: { submissions: true, issues: true } },
    },
  });

  return (
    <AdminShell
      siteName={settings.siteName}
      locale={locale}
      user={user}
      journals={journals}
      tasks={tasks}
    >
      <AdminJournalsClient journals={fullJournals} locale={locale} />
    </AdminShell>
  );
}
