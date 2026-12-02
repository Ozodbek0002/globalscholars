import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { JournalSettingsClient } from "@/components/JournalSettingsClient";

export default async function JournalSettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ user, locale, settings, journals, tasks }, journal] = await Promise.all([
    getAdminShellContext(),
    prisma.journal.findUnique({ where: { slug } }),
  ]);

  if (!journal) notFound();

  return (
    <AdminShell
      siteName={settings.siteName}
      locale={locale}
      user={user}
      journals={journals}
      currentJournalSlug={slug}
      tasks={tasks}
    >
      <JournalSettingsClient journal={journal} locale={locale} />
    </AdminShell>
  );
}
