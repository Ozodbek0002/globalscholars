import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Anti-spam honeypot field check (fixes spam registration issue on original site)
    if (body.websiteUrl) {
      return NextResponse.json({ error: "Spam detected" }, { status: 400 });
    }

    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const givenName = String(body.givenName || "").trim();
    const familyName = String(body.familyName || "").trim();
    const affiliation = String(body.affiliation || "").trim();
    const country = String(body.country || "UZ").trim();

    if (!username || !email || !password || !givenName || !familyName) {
      return NextResponse.json(
        { error: "All required fields must be filled" },
        { status: 400 }
      );
    }

    const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    const minLen = settings?.minPasswordLength ?? 6;
    if (password.length < minLen) {
      return NextResponse.json(
        { error: `Password must be at least ${minLen} characters` },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Username or email is already registered" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        managedPassword: password,
        givenName,
        familyName,
        affiliation: affiliation || null,
        country,
        isSiteAdmin: false,
      },
    });

    // Assign AUTHOR & READER roles on flagship journal by default
    const defaultJournal = await prisma.journal.findFirst({ orderBy: { orderIndex: "asc" } });
    if (defaultJournal) {
      await prisma.userJournalRole.createMany({
        data: [
          { userId: user.id, journalId: defaultJournal.id, role: "AUTHOR" },
          { userId: user.id, journalId: defaultJournal.id, role: "READER" },
        ],
      });
    }

    const token = await createSessionToken({
      userId: user.id,
      username: user.username,
      isSiteAdmin: false,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        givenName: user.givenName,
        familyName: user.familyName,
      },
      redirectTo: "/",
    });

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
