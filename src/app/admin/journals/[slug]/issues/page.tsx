import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { IssuesClient } from "@/components/IssuesClient";

export default async function JournalIssuesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ user, locale, settings, journals, tasks }, journal] = await Promise.all([
    getAdminShellContext(),
    prisma.journal.findUnique({
      where: { slug },
      select: {
        id: true,
        issues: {
          orderBy: [{ year: "desc" }, { volume: "desc" }, { id: "desc" }],
          include: { _count: { select: { submissions: true } } },
        },
      },
    }),
  ]);

  if (!journal) notFound();

  const serialized = journal.issues.map((i) => ({
    ...i,
    publishedAt: i.publishedAt ? i.publishedAt.toISOString() : null,
  }));

  return (
    <AdminShell
      siteName={settings.siteName}
      locale={locale}
      user={user}
      journals={journals}
      currentJournalSlug={slug}
      tasks={tasks}
    >
      <IssuesClient slug={slug} journalId={journal.id} issues={serialized} locale={locale} />
    </AdminShell>
  );
}
