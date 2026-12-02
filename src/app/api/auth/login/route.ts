import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email: username }],
      },
      include: {
        journalRoles: {
          include: { journal: { select: { slug: true } } },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const token = await createSessionToken({
      userId: user.id,
      username: user.username,
      isSiteAdmin: user.isSiteAdmin,
    });

    const isStaff =
      user.isSiteAdmin ||
      user.journalRoles.some((r) =>
        ["JOURNAL_MANAGER", "EDITOR", "SECTION_EDITOR", "REVIEWER", "COPYEDITOR", "LAYOUT_EDITOR"].includes(r.role)
      );

    const redirectTo = user.isSiteAdmin
      ? "/admin"
      : isStaff
        ? `/admin/journals/${user.journalRoles[0]?.journal.slug || "ijsir"}/submissions`
        : "/";

    const response = NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        givenName: user.givenName,
        familyName: user.familyName,
        isSiteAdmin: user.isSiteAdmin,
      },
      redirectTo,
    });

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
