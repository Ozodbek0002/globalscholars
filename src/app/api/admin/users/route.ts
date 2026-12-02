import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

type SessionUser = NonNullable<Awaited<ReturnType<typeof getSessionUser>>>;

// Only site admins and the journal's managers may manage its users.
function canManageJournal(user: SessionUser, journalId: number) {
  return (
    user.isSiteAdmin ||
    user.journalRoles.some((r) => r.journalId === journalId && r.role === "JOURNAL_MANAGER")
  );
}

const forbidden = () => NextResponse.json({ error: "Forbidden" }, { status: 403 });

export async function POST(request: Request) {
  const currentUser = await getSessionUser();
  if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const journalId = Number(body.journalId);
    const role = String(body.role || "AUTHOR");
    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const givenName = String(body.givenName || "").trim();
    const familyName = String(body.familyName || "").trim();
    const rawPassword = String(body.password || "").trim();
    const password = rawPassword;

    if (!canManageJournal(currentUser, journalId)) return forbidden();

    let targetUser = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    });

    if (!targetUser) {
      if (!username || !email || !givenName || !familyName) {
        return NextResponse.json({ error: "All user fields required" }, { status: 400 });
      }
      if (password.length < 4) {
        return NextResponse.json(
          { error: "Password must be at least 4 characters" },
          { status: 400 }
        );
      }
      const passwordHash = await bcrypt.hash(password, 10);
      targetUser = await prisma.user.create({
        data: {
          username,
          email,
          passwordHash,
          givenName,
          familyName,
          affiliation: body.affiliation || null,
        },
      });
    } else if (rawPassword) {
      if (targetUser.isSiteAdmin && !currentUser.isSiteAdmin) return forbidden();
      if (rawPassword.length < 4) {
        return NextResponse.json(
          { error: "Password must be at least 4 characters" },
          { status: 400 }
        );
      }
      const passwordHash = await bcrypt.hash(rawPassword, 10);
      targetUser = await prisma.user.update({
        where: { id: targetUser.id },
        data: {
          passwordHash,
        },
      });
    }

    await prisma.userJournalRole.upsert({
      where: {
        userId_journalId_role: {
          userId: targetUser.id,
          journalId,
          role,
        },
      },
      update: {},
      create: {
        userId: targetUser.id,
        journalId,
        role,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin create user error:", error);
    return NextResponse.json({ error: "Failed to save user" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const currentUser = await getSessionUser();
  if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const userId = Number(body.userId);
    const roleId = body.roleId ? Number(body.roleId) : null;
    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const givenName = String(body.givenName || "").trim();
    const familyName = String(body.familyName || "").trim();
    const password = String(body.password || "").trim();
    const role = body.role ? String(body.role) : null;

    if (!userId || !username || !email || !givenName || !familyName) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    const [roleRow, targetUser] = await Promise.all([
      roleId ? prisma.userJournalRole.findUnique({ where: { id: roleId } }) : null,
      prisma.user.findUnique({ where: { id: userId } }),
    ]);
    if (!targetUser) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (!currentUser.isSiteAdmin) {
      if (targetUser.isSiteAdmin) return forbidden();
      if (!roleRow || roleRow.userId !== userId || !canManageJournal(currentUser, roleRow.journalId)) {
        return forbidden();
      }
    }

    const conflict = await prisma.user.findFirst({
      where: {
        id: { not: userId },
        OR: [{ username }, { email }],
      },
    });

    if (conflict) {
      return NextResponse.json(
        { error: "Username or email already used by another user" },
        { status: 409 }
      );
    }

    const updateData: Record<string, unknown> = {
      username,
      email,
      givenName,
      familyName,
    };

    if (password) {
      if (password.length < 4) {
        return NextResponse.json(
          { error: "Password must be at least 4 characters" },
          { status: 400 }
        );
      }
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    if (roleId && role) {
      await prisma.userJournalRole.update({
        where: { id: roleId },
        data: { role },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin update user error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const currentUser = await getSessionUser();
  if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const roleId = Number(searchParams.get("roleId"));
  const roleRow = await prisma.userJournalRole.findUnique({ where: { id: roleId } });
  if (!roleRow) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!canManageJournal(currentUser, roleRow.journalId)) return forbidden();
  await prisma.userJournalRole.delete({ where: { id: roleId } });
  return NextResponse.json({ ok: true });
}
