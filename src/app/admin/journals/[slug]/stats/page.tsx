import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { JournalStatsClient } from "@/components/JournalStatsClient";

export default async function JournalStatsPage({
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
        abbreviation: true,
        submissions: {
          orderBy: { abstractViews: "desc" },
          select: {
            id: true,
            title: true,
            stage: true,
            status: true,
            abstractViews: true,
            fileViews: true,
            submittedAt: true,
            issue: { select: { title: true } },
          },
        },
        issues: {
          orderBy: [{ year: "asc" }, { volume: "asc" }, { id: "asc" }],
          select: {
            id: true,
            title: true,
            volume: true,
            number: true,
            year: true,
            submissions: {
              select: { status: true, abstractViews: true, fileViews: true },
            },
          },
        },
        roles: {
          select: { role: true },
        },
      },
    }),
  ]);

  if (!journal) notFound();

  const serializedSubmissions = journal.submissions.map((s) => ({
    id: s.id,
    title: s.title,
    stage: s.stage,
    status: s.status,
    abstractViews: s.abstractViews,
    fileViews: s.fileViews,
    submittedAt: s.submittedAt.toISOString(),
    issueTitle: s.issue?.title || null,
  }));

  const issueTrends = journal.issues.map((iss) => ({
    label: iss.title || `V${iss.volume} N${iss.number}`,
    articles: iss.submissions.filter((s) => s.status === "PUBLISHED").length,
    views: iss.submissions.reduce((acc, s) => acc + s.abstractViews, 0),
    downloads: iss.submissions.reduce((acc, s) => acc + s.fileViews, 0),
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
      <JournalStatsClient
        slug={slug}
        abbreviation={journal.abbreviation}
        locale={locale}
        submissions={serializedSubmissions}
        roles={journal.roles}
        issueTrends={issueTrends}
      />
    </AdminShell>
  );
}
