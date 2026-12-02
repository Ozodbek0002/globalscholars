"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2, ExternalLink, Settings } from "lucide-react";
import { type AdminLocale, getAdminTranslations } from "@/lib/i18n";
import { ConfirmModal } from "@/components/ConfirmModal";

interface JournalRow {
  id: number;
  slug: string;
  name: string;
  abbreviation: string;
  issn: string | null;
  _count: { submissions: number; issues: number };
}

export function AdminJournalsClient({
  journals,
  locale,
}: {
  journals: JournalRow[];
  locale: AdminLocale;
}) {
  const router = useRouter();
  const t = getAdminTranslations(locale);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    slug: "",
    name: "",
    abbreviation: "",
    issn: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<JournalRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/journals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Error");
      setLoading(false);
      return;
    }
    setShowCreate(false);
    setForm({ slug: "", name: "", abbreviation: "", issn: "", description: "" });
    setLoading(false);
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    await fetch(`/api/admin/journals/${deleteTarget.slug}`, { method: "DELETE" });
    setDeleting(false);
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0f2a57]">{t.hostedJournals}</h1>
          <p className="text-sm text-slate-600">{t.hostedJournalsDesc}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.createJournal}
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg border border-slate-200 space-y-4">
          <h2 className="font-bold text-[#0f2a57]">{t.addJournalTitle}</h2>
          {error && <div className="p-2 bg-red-50 text-red-700 text-sm rounded">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder={t.journalPath}
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
            />
            <input
              type="text"
              required
              placeholder={t.abbreviation}
              value={form.abbreviation}
              onChange={(e) => setForm({ ...form, abbreviation: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
            />
            <input
              type="text"
              placeholder="ISSN"
              value={form.issn}
              onChange={(e) => setForm({ ...form, issn: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
            />
          </div>
          <input
            type="text"
            required
            placeholder={t.fullName}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
          <textarea
            rows={2}
            placeholder={t.shortDesc}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded bg-[#0f2a57] text-white text-sm font-semibold cursor-pointer"
            >
              {loading ? t.saving : t.save}
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 rounded border border-slate-300 text-sm cursor-pointer"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">{t.journalName}</th>
              <th className="px-4 py-3">Path</th>
              <th className="px-4 py-3">{t.issues} / {t.items}</th>
              <th className="px-4 py-3 text-right">{t.action}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {journals.map((j) => (
              <tr key={j.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-semibold text-[#0f2a57]">{j.name}</div>
                  <div className="text-xs text-slate-500">
                    {j.abbreviation} {j.issn ? `• ISSN ${j.issn}` : ""}
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">/{j.slug}</td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {j._count.issues} • {j._count.submissions}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/journals/${j.slug}/settings`}
                      className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-700"
                      title={t.settings}
                    >
                      <Settings className="w-4 h-4" />
                    </Link>
                    <Link
                      href={`/journals/${j.slug}`}
                      target="_blank"
                      className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-[#0f2a57]"
                      title={t.viewSite}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(j)}
                      className="p-1.5 rounded border border-slate-200 hover:bg-red-50 text-red-600 cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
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
        title={locale === "en" ? "Delete Journal" : "Jurnalni o'chirish"}
        description={
          deleteTarget
            ? locale === "en"
              ? `Are you sure you want to delete "${deleteTarget.name}" (${deleteTarget.abbreviation}) and all its issues and articles? This action cannot be undone.`
              : `Haqiqatan ham «${deleteTarget.name}» (${deleteTarget.abbreviation}) jurnalini hamda uning barcha sonlari va maqolalarini o'chirmoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.`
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
