import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const submissionId = Number(id);
  const body = await request.json();

  const data: Record<string, unknown> = {};
  if (body.stage) data.stage = body.stage;
  if (body.status) {
    data.status = body.status;
    if (body.status === "PUBLISHED") {
      data.publishedAt = new Date();
    }
  }
  if (body.title !== undefined) data.title = body.title;
  if (body.subtitle !== undefined) data.subtitle = body.subtitle;
  if (body.abstract !== undefined) data.abstract = body.abstract;
  if (body.keywords !== undefined) data.keywords = body.keywords;
  if (body.referencesText !== undefined) data.referencesText = body.referencesText;
  if (body.pages !== undefined) data.pages = body.pages;
  if (body.authorsJson !== undefined) data.authorsJson = body.authorsJson;
  if (body.issueId !== undefined) {
    data.issueId = body.issueId ? Number(body.issueId) : null;
  }

  const submission = await prisma.submission.update({
    where: { id: submissionId },
    data,
  });

  return NextResponse.json({ submission });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.submission.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
