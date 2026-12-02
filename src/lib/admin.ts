import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { getSessionUser } from "./auth";
import { getSiteContext } from "./site";

export const getAdminShellContext = cache(async () => {
  const [user, { locale, settings }] = await Promise.all([
    getSessionUser(),
    getSiteContext(),
  ]);

  if (!user) {
    redirect("/login");
  }

  const isStaff =
    user.isSiteAdmin ||
    user.journalRoles.some((r) =>
      [
        "JOURNAL_MANAGER",
        "EDITOR",
        "SECTION_EDITOR",
        "REVIEWER",
        "COPYEDITOR",
        "LAYOUT_EDITOR",
      ].includes(r.role)
    );

  if (!isStaff) {
    redirect("/");
  }

  const [journals, tasks] = await Promise.all([
    prisma.journal.findMany({
      orderBy: { orderIndex: "asc" },
      select: { id: true, slug: true, name: true, abbreviation: true },
    }),
    prisma.taskItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        title: true,
        message: true,
        linkUrl: true,
        isRead: true,
        createdAt: true,
      },
    }),
  ]);

  const adminLocale = locale === "en" ? "en" : "uz";

  return {
    user,
    locale: adminLocale as "uz" | "en",
    settings,
    journals,
    tasks: tasks.map((t) => ({
      id: t.id,
      title: t.title,
      message: t.message,
      linkUrl: t.linkUrl,
      isRead: t.isRead,
      createdAt: t.createdAt.toISOString(),
    })),
  };
});
