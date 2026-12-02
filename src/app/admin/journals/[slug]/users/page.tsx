import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminShellContext } from "@/lib/admin";
import { AdminShell } from "@/components/AdminShell";
import { JournalUsersClient } from "@/components/JournalUsersClient";

export default async function JournalUsersPage({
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
        roles: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
                givenName: true,
                familyName: true,
                managedPassword: true,
              },
            },
          },
          orderBy: { id: "asc" },
        },
      },
    }),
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
      <JournalUsersClient journalId={journal.id} roles={journal.roles} locale={locale} />
    </AdminShell>
  );
}
