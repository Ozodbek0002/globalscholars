import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const task = await prisma.taskItem.update({
    where: { id: Number(body.id) },
    data: { isRead: Boolean(body.isRead) },
  });
  return NextResponse.json({ task });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  await prisma.taskItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
