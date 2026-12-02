import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const articleId = Number(id);
  if (Number.isNaN(articleId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const article = await prisma.submission.findUnique({
    where: { id: articleId },
  });

  if (!article) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.submission.update({
    where: { id: articleId },
    data: { fileViews: { increment: 1 } },
  });

  const fileName = article.pdfFileName || "article.pdf";
  const pdfHeaders = {
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename="${fileName}"`,
  };

  // Uploaded files live in Vercel Blob (absolute URL); seed files are bundled in /public.
  if (article.pdfUrl && /^https?:\/\//.test(article.pdfUrl)) {
    const res = await fetch(article.pdfUrl);
    if (!res.ok || !res.body) {
      return NextResponse.json({ error: "PDF file not found" }, { status: 404 });
    }
    return new NextResponse(res.body, { headers: pdfHeaders });
  }

  const relPath = (article.pdfUrl || "/uploads/sample-article.pdf").replace(/^\//, "");
  const fullPath = path.join(process.cwd(), "public", relPath);

  if (fs.existsSync(fullPath)) {
    const buffer = fs.readFileSync(fullPath);
    return new NextResponse(buffer, { headers: pdfHeaders });
  }

  return NextResponse.json({ error: "PDF file not found" }, { status: 404 });
}
