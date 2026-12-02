import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const updateData: Record<string, unknown> = {
      givenName: String(body.givenName || user.givenName).trim(),
      familyName: String(body.familyName || user.familyName).trim(),
      preferredName: body.preferredName ? String(body.preferredName).trim() : null,
      affiliation: body.affiliation ? String(body.affiliation).trim() : null,
      country: body.country ? String(body.country).trim() : "UZ",
      orcid: body.orcid ? String(body.orcid).trim() : null,
    };

    if (body.newPassword && String(body.newPassword).length >= 6) {
      const nextPass = String(body.newPassword);
      updateData.passwordHash = await bcrypt.hash(nextPass, 10);
      updateData.managedPassword = nextPass;
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        givenName: true,
        familyName: true,
        preferredName: true,
        affiliation: true,
        country: true,
        orcid: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
