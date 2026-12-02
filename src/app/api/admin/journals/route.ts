import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !user.isSiteAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const slug = String(body.slug || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    const name = String(body.name || "").trim();
    const abbreviation = String(body.abbreviation || "").trim();
    const description = String(body.description || "").trim();
    const issn = body.issn ? String(body.issn).trim() : null;

    if (!slug || !name || !abbreviation) {
      return NextResponse.json({ error: "Slug, name and abbreviation are required" }, { status: 400 });
    }

    const count = await prisma.journal.count();
    const journal = await prisma.journal.create({
      data: {
        slug,
        name,
        abbreviation,
        issn,
        description: description || `${name} academic journal.`,
        aboutHtml: `<p>${name}</p>`,
        guidelinesHtml: `<p>Author guidelines for ${name}.</p>`,
        editorialTeamHtml: `<p>Editorial team of ${name}.</p>`,
        orderIndex: count + 1,
      },
    });

    await prisma.journalSection.create({
      data: { journalId: journal.id, title: "Articles", abbreviation: "ART", orderIndex: 1 },
    });

    await prisma.userJournalRole.create({
      data: { userId: user.id, journalId: journal.id, role: "JOURNAL_MANAGER" },
    });

    return NextResponse.json({ journal });
  } catch (error) {
    console.error("Create journal error:", error);
    return NextResponse.json({ error: "Failed to create journal (slug might exist)" }, { status: 500 });
  }
}
