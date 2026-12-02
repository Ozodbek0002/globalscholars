import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const submissionId = Number(id);
  const body = await request.json();

  if (body.discussionId) {
    const msg = await prisma.discussionMessage.create({
      data: {
        discussionId: Number(body.discussionId),
        userId: user.id,
        content: String(body.content || "").trim(),
      },
      include: { user: { select: { givenName: true, familyName: true, username: true } } },
    });
    return NextResponse.json({ message: msg });
  }

  const discussion = await prisma.discussion.create({
    data: {
      submissionId,
      stage: String(body.stage || "SUBMISSION"),
      subject: String(body.subject || "Editorial Discussion").trim(),
      messages: {
        create: {
          userId: user.id,
          content: String(body.content || "").trim(),
        },
      },
    },
    include: {
      messages: {
        include: { user: { select: { givenName: true, familyName: true, username: true } } },
      },
    },
  });

  return NextResponse.json({ discussion });
}
