import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { SubmissionsQueueClient } from "@/components/SubmissionsQueueClient";

export default async function JournalSubmissionsPage({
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
        submissions: {
          orderBy: { id: "desc" },
          select: {
            id: true,
            title: true,
            stage: true,
            status: true,
            authorsJson: true,
            submittedAt: true,
            issue: { select: { title: true } },
          },
        },
      },
    }),
  ]);

  if (!journal) notFound();

  const rows = journal.submissions.map((s) => ({
    id: s.id,
    title: s.title,
    stage: s.stage,
    status: s.status,
    authorsJson: s.authorsJson,
    submittedAt: s.submittedAt.toISOString(),
    issueTitle: s.issue?.title || null,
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
      <SubmissionsQueueClient slug={slug} submissions={rows} locale={locale} />
    </AdminShell>
  );
}
