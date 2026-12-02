"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { type AdminLocale, getAdminTranslations } from "@/lib/i18n";

interface IssueOpt {
  id: number;
  title: string | null;
}

export function QuickSubmitClient({
  slug,
  journalId,
  issues,
  locale,
}: {
  slug: string;
  journalId: number;
  issues: IssueOpt[];
  locale: AdminLocale;
}) {
  const router = useRouter();
  const t = getAdminTranslations(locale);
  const [title, setTitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [abstract, setAbstract] = useState("");
  const [keywords, setKeywords] = useState("");
  const [pages, setPages] = useState("");
  const [issueId, setIssueId] = useState(issues[0]?.id ? String(issues[0].id) : "");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [doneId, setDoneId] = useState<number | null>(null);

  async function handleQuickPublish(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setDoneId(null);

    const formData = new FormData();
    formData.append("journalId", String(journalId));
    formData.append("title", title);
    formData.append("abstract", abstract);
    formData.append("keywords", keywords);
    formData.append(
      "authorsJson",
      JSON.stringify([{ name: authorName, affiliation }])
    );
    if (file) formData.append("file", file);

    const res = await fetch("/api/submissions", { method: "POST", body: formData });
    const data = await res.json();

    if (res.ok && data.submission?.id) {
      await fetch(`/api/admin/submissions/${data.submission.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: "PRODUCTION",
          status: "PUBLISHED",
          issueId: issueId ? Number(issueId) : null,
          pages,
        }),
      });
      setDoneId(data.submission.id);
      setTitle("");
      setAuthorName("");
      setAbstract("");
      setKeywords("");
      setPages("");
      setFile(null);
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleQuickPublish} className="bg-white p-6 rounded-lg border border-slate-200 space-y-4">
      <div className="border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-bold text-[#0f2a57]">{t.quickSubmitTitle}</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">{t.quickSubmitDesc}</p>
      </div>

      {doneId && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {t.savedSuccess} (#{doneId}){" "}
          <a
            href={`/journals/${slug}/article/${doneId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline ml-2"
          >
            {t.viewPublished} →
          </a>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {locale === "en" ? "Article Title *" : "Maqola sarlavhasi *"}
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {locale === "en" ? "Author Name *" : "Muallif F.I.Sh. *"}
          </label>
          <input
            type="text"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {locale === "en" ? "Affiliation" : "Ish joyi / OTM"}
          </label>
          <input
            type="text"
            value={affiliation}
            onChange={(e) => setAffiliation(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">{t.assignIssue}</label>
          <select
            value={issueId}
            onChange={(e) => setIssueId(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
          >
            {issues.map((i) => (
              <option key={i.id} value={i.id}>
                {i.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">{t.pages}</label>
          <input
            type="text"
            placeholder="10-18"
            value={pages}
            onChange={(e) => setPages(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">PDF</label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-xs py-1.5"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {locale === "en" ? "Abstract *" : "Annotatsiya *"}
        </label>
        <textarea
          rows={4}
          required
          value={abstract}
          onChange={(e) => setAbstract(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {locale === "en" ? "Keywords" : "Kalit so'zlar"}
        </label>
        <input
          type="text"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-5 py-2.5 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
      >
        {loading ? t.saving : t.publishImmediately}
      </button>
    </form>
  );
}
