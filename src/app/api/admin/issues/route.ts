import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const journalId = Number(body.journalId);
  const volume = Number(body.volume);
  const number = String(body.number || "1");
  const year = Number(body.year);
  const title = body.title ? String(body.title).trim() : `Vol. ${volume} No. ${number} (${year})`;

  const issue = await prisma.issue.create({
    data: {
      journalId,
      volume,
      number,
      year,
      title,
      description: body.description || null,
      isPublished: false,
      isCurrent: false,
    },
  });

  return NextResponse.json({ issue });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const id = Number(body.id);
  const existing = await prisma.issue.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (body.action === "publish") {
    // Unset previous current issue for this journal
    await prisma.issue.updateMany({
      where: { journalId: existing.journalId },
      data: { isCurrent: false },
    });

    const issue = await prisma.issue.update({
      where: { id },
      data: {
        isPublished: true,
        isCurrent: true,
        publishedAt: existing.publishedAt || new Date(),
      },
    });

    // Also publish any SCHEDULED submissions in this issue
    await prisma.submission.updateMany({
      where: { issueId: id, status: "SCHEDULED" },
      data: { status: "PUBLISHED", publishedAt: new Date() },
    });

    return NextResponse.json({ issue });
  }

  if (body.action === "setCurrent") {
    await prisma.issue.updateMany({
      where: { journalId: existing.journalId },
      data: { isCurrent: false },
    });
    const issue = await prisma.issue.update({
      where: { id },
      data: { isCurrent: true, isPublished: true },
    });
    return NextResponse.json({ issue });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  await prisma.issue.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
