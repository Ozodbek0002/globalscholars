import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in first" }, { status: 401 });
    }

    const formData = await request.formData();
    const journalId = Number(formData.get("journalId"));
    const sectionId = formData.get("sectionId") ? Number(formData.get("sectionId")) : null;
    const title = String(formData.get("title") || "").trim();
    const subtitle = String(formData.get("subtitle") || "").trim() || null;
    const abstract = String(formData.get("abstract") || "").trim();
    const keywords = String(formData.get("keywords") || "").trim() || null;
    const language = String(formData.get("language") || "uz");
    const referencesText = String(formData.get("referencesText") || "").trim() || null;
    const authorsJson = String(formData.get("authorsJson") || "[]");
    const file = formData.get("file") as File | null;

    if (!journalId || !title || !abstract) {
      return NextResponse.json(
        { error: "Journal, title, and abstract are required" },
        { status: 400 }
      );
    }

    let pdfUrl: string | null = null;
    let pdfFileName: string | null = null;
    let fileSize = 0;

    if (file && file.size > 0) {
      const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const blob = await put(`uploads/${safeName}`, file, {
        access: "public",
        contentType: file.type || "application/pdf",
      });
      pdfUrl = blob.url;
      pdfFileName = file.name;
      fileSize = file.size;
    }

    const submission = await prisma.submission.create({
      data: {
        journalId,
        sectionId,
        submitterId: user.id,
        stage: "SUBMISSION",
        status: "QUEUED",
        title,
        subtitle,
        abstract,
        keywords,
        language,
        authorsJson,
        referencesText,
        pdfUrl,
        pdfFileName,
      },
    });

    if (pdfUrl && pdfFileName) {
      await prisma.submissionFile.create({
        data: {
          submissionId: submission.id,
          fileName: pdfFileName,
          fileUrl: pdfUrl,
          fileSize,
          stage: "SUBMISSION",
          fileType: "MANUSCRIPT",
          uploadedBy: `${user.givenName} ${user.familyName}`,
        },
      });
    }

    await prisma.submissionParticipant.create({
      data: {
        submissionId: submission.id,
        userId: user.id,
        role: "AUTHOR",
      },
    });

    return NextResponse.json({ submission });
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json({ error: "Failed to submit manuscript" }, { status: 500 });
  }
}
