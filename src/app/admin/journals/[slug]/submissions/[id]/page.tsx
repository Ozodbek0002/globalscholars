import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { SubmissionWorkflowClient } from "@/components/SubmissionWorkflowClient";

export default async function SingleSubmissionWorkflowPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  const subId = Number(id);
  if (Number.isNaN(subId)) notFound();

  const [{ user, locale, settings, journals, tasks }, submission, issues] = await Promise.all([
    getAdminShellContext(),
    prisma.submission.findUnique({
      where: { id: subId },
      include: {
        journal: { select: { slug: true } },
        files: true,
        participants: {
          include: {
            user: { select: { givenName: true, familyName: true, username: true } },
          },
        },
        discussions: {
          include: {
            messages: {
              orderBy: { createdAt: "asc" },
              include: { user: { select: { givenName: true, familyName: true } } },
            },
          },
        },
      },
    }),
    prisma.issue.findMany({
      where: { journal: { slug } },
      orderBy: [{ year: "desc" }, { volume: "desc" }, { id: "desc" }],
      select: { id: true, title: true, isPublished: true },
    }),
  ]);

  if (!submission || submission.journal.slug !== slug) notFound();

  const serialized = {
    ...submission,
    discussions: submission.discussions.map((d) => ({
      ...d,
      messages: d.messages.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      })),
    })),
  };

  return (
    <AdminShell
      siteName={settings.siteName}
      locale={locale}
      user={user}
      journals={journals}
      currentJournalSlug={slug}
      tasks={tasks}
    >
      <SubmissionWorkflowClient
        slug={slug}
        submission={serialized}
        issues={issues}
        locale={locale}
      />
    </AdminShell>
  );
}
