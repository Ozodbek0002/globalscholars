import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("journal");

  const submissions = await prisma.submission.findMany({
    where: slug ? { journal: { slug } } : undefined,
    include: {
      journal: { select: { abbreviation: true } },
      issue: { select: { title: true } },
    },
    orderBy: { id: "desc" },
  });

  const rows = [
    ["ID", "Journal", "Title", "Stage", "Status", "Issue", "Abstract Views", "File Views", "Submitted At"].join(","),
    ...submissions.map((s) =>
      [
        s.id,
        `"${s.journal.abbreviation}"`,
        `"${s.title.replace(/"/g, '""')}"`,
        s.stage,
        s.status,
        `"${s.issue?.title || ""}"`,
        s.abstractViews,
        s.fileViews,
        s.submittedAt.toISOString().slice(0, 10),
      ].join(",")
    ),
  ];

  return new NextResponse(rows.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="globalscholars-report-${slug || "all"}.csv"`,
    },
  });
}
