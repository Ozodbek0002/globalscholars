import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || !user.isSiteAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const settings = await prisma.siteSettings.update({
    where: { id: 1 },
    data: {
      siteName: body.siteName,
      minPasswordLength: Number(body.minPasswordLength) || 6,
      contactName: body.contactName,
      contactEmail: body.contactEmail,
      privacyStatement: body.privacyStatement,
      themeName: body.themeName,
      primaryColor: body.primaryColor,
      footerHtml: body.footerHtml,
      defaultLocale: body.defaultLocale,
    },
  });

  return NextResponse.json({ settings });
}
