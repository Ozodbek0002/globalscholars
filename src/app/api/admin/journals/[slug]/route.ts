import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  const body = await request.json();

  const journal = await prisma.journal.update({
    where: { slug },
    data: {
      name: body.name,
      abbreviation: body.abbreviation,
      issn: body.issn || null,
      description: body.description,
      aboutHtml: body.aboutHtml,
      guidelinesHtml: body.guidelinesHtml,
      editorialTeamHtml: body.editorialTeamHtml,
      contactName: body.contactName,
      contactEmail: body.contactEmail,
      contactPhone: body.contactPhone,
      contactAddress: body.contactAddress,
      licenseType: body.licenseType,
      copyrightHolder: body.copyrightHolder,
      coverColor: body.coverColor,
      enableSubmissions:
        typeof body.enableSubmissions === "boolean" ? body.enableSubmissions : undefined,
    },
  });

  return NextResponse.json({ journal });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const user = await getSessionUser();
  if (!user || !user.isSiteAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { slug } = await params;
  await prisma.journal.delete({ where: { slug } });
  return NextResponse.json({ ok: true });
}
