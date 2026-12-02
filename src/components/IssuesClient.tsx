"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle, Plus, Trash2 } from "lucide-react";
import { type AdminLocale, getAdminTranslations } from "@/lib/i18n";
import { ConfirmModal } from "@/components/ConfirmModal";

interface IssueRow {
  id: number;
  volume: number;
  number: string;
  year: number;
  title: string | null;
  isPublished: boolean;
  isCurrent: boolean;
  publishedAt: string | null;
  _count: { submissions: number };
}

export function IssuesClient({
  slug,
  journalId,
  issues,
  locale,
}: {
  slug: string;
  journalId: number;
  issues: IssueRow[];
  locale: AdminLocale;
}) {
  const router = useRouter();
  const t = getAdminTranslations(locale);
  const [tab, setTab] = useState<"future" | "back">("future");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ volume: 2, number: "04", year: 2026, title: "" });
  const [deleteTarget, setDeleteTarget] = useState<IssueRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const futureIssues = issues.filter((i) => !i.isPublished);
  const backIssues = issues.filter((i) => i.isPublished);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/issues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ journalId, ...form }),
    });
    setShowCreate(false);
    router.refresh();
  }

  async function handleAction(id: number, action: "publish" | "setCurrent") {
    await fetch("/api/admin/issues", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    await fetch(`/api/admin/issues?id=${deleteTarget.id}`, { method: "DELETE" });
    setDeleting(false);
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#0f2a57]">{t.issues}</h1>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.createIssue}
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white p-5 rounded-lg border border-slate-200 space-y-4">
          <h2 className="font-bold text-[#0f2a57]">{t.createIssue}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="number"
              required
              placeholder="Volume"
              value={form.volume}
              onChange={(e) => setForm({ ...form, volume: Number(e.target.value) })}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
            />
            <input
              type="text"
              required
              placeholder="Number (e.g. 04)"
              value={form.number}
              onChange={(e) => setForm({ ...form, number: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
            />
            <input
              type="number"
              required
              placeholder="Year"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
            />
            <input
              type="text"
              placeholder="Title (optional)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-[#0f2a57] text-white text-sm font-semibold cursor-pointer"
          >
            {t.save}
          </button>
        </form>
      )}

      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab("future")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 cursor-pointer ${
            tab === "future" ? "border-[#0f2a57] text-[#0f2a57]" : "border-transparent text-slate-500"
          }`}
        >
          {t.futureIssues} ({futureIssues.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("back")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 cursor-pointer ${
            tab === "back" ? "border-[#0f2a57] text-[#0f2a57]" : "border-transparent text-slate-500"
          }`}
        >
          {t.backIssues} ({backIssues.length})
        </button>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">{t.issue}</th>
              <th className="px-4 py-3">{t.items}</th>
              {tab === "back" && <th className="px-4 py-3">{t.publishedDate}</th>}
              <th className="px-4 py-3 text-right">{t.action}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {(tab === "future" ? futureIssues : backIssues).map((issue) => (
              <tr key={issue.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-[#0f2a57]">
                  {issue.title || `Vol. ${issue.volume} No. ${issue.number} (${issue.year})`}
                  {issue.isCurrent && (
                    <span className="ml-2 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-xs border border-emerald-200">
                      {t.currentBadge}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">{issue._count.submissions}</td>
                {tab === "back" && (
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {issue.publishedAt ? issue.publishedAt.slice(0, 10) : "-"}
                  </td>
                )}
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    {!issue.isPublished ? (
                      <button
                        type="button"
                        onClick={() => handleAction(issue.id, "publish")}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        {t.publishIssue}
                      </button>
                    ) : (
                      <>
                        {!issue.isCurrent && (
                          <button
                            type="button"
                            onClick={() => handleAction(issue.id, "setCurrent")}
                            className="px-2.5 py-1 rounded border border-slate-300 text-xs font-medium hover:bg-slate-100 cursor-pointer"
                          >
                            {t.setCurrent}
                          </button>
                        )}
                        <Link
                          href={`/journals/${slug}/issue/${issue.id}`}
                          target="_blank"
                          className="px-2.5 py-1 rounded border border-slate-300 text-xs font-medium text-[#0f2a57] hover:bg-slate-100"
                        >
                          {t.view}
                        </Link>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(issue)}
                      className="p-1.5 rounded border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={locale === "en" ? "Delete Issue" : "Sonni o'chirish"}
        description={
          deleteTarget
            ? locale === "en"
              ? `Are you sure you want to delete "${deleteTarget.title || `Vol. ${deleteTarget.volume} No. ${deleteTarget.number} (${deleteTarget.year})`}"? This action cannot be undone.`
              : `Haqiqatan ham «${deleteTarget.title || `Vol. ${deleteTarget.volume} No. ${deleteTarget.number} (${deleteTarget.year})`}» sonini o'chirmoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.`
            : ""
        }
        confirmLabel={locale === "en" ? "Yes, delete" : "Ha, o'chirish"}
        cancelLabel={t.cancel}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
