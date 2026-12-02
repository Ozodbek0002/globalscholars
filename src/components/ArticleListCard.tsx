import Link from "next/link";
import { FileDown, FileText } from "lucide-react";

export interface AuthorItem {
  name: string;
  affiliation?: string;
  email?: string;
  orcid?: string;
}

export function parseAuthors(authorsJson: string): AuthorItem[] {
  try {
    const parsed = JSON.parse(authorsJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface ArticleListCardProps {
  journalSlug: string;
  article: {
    id: number;
    title: string;
    authorsJson: string;
    pages: string | null;
    pdfUrl: string | null;
    publishedAt: Date | null;
  };
}

export function ArticleListCard({ journalSlug, article }: ArticleListCardProps) {
  const authors = parseAuthors(article.authorsJson);

  return (
    <div className="py-4 border-b border-slate-200 last:border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0">
        <h4 className="text-base font-semibold text-[#0f2a57] leading-snug">
          <Link
            href={`/journals/${journalSlug}/article/${article.id}`}
            className="hover:underline"
          >
            {article.title}
          </Link>
        </h4>
        <div className="mt-1 text-sm text-slate-600">
          {authors.map((a) => a.name).join(", ")}
        </div>
        {article.pages && (
          <div className="mt-0.5 text-xs text-slate-500">Pages: {article.pages}</div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Link
          href={`/journals/${journalSlug}/article/${article.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <FileText className="w-3.5 h-3.5" />
          Abstract
        </Link>
        {article.pdfUrl && (
          <a
            href={`/api/articles/${article.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0f2a57] text-white text-xs font-semibold hover:bg-[#163b7a]"
          >
            <FileDown className="w-3.5 h-3.5" />
            PDF
          </a>
        )}
      </div>
    </div>
  );
}
