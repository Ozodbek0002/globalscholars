"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RichTextEditor } from "@/components/RichTextEditor";
import { type AdminLocale, getAdminTranslations } from "@/lib/i18n";

interface JournalSettingsData {
  slug: string;
  name: string;
  abbreviation: string;
  issn: string | null;
  description: string;
  aboutHtml: string;
  guidelinesHtml: string;
  editorialTeamHtml: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  licenseType: string;
  copyrightHolder: string;
  coverColor: string;
  enableSubmissions: boolean;
}

export function JournalSettingsClient({
  journal,
  locale,
}: {
  journal: JournalSettingsData;
  locale: AdminLocale;
}) {
  const router = useRouter();
  const t = getAdminTranslations(locale);
  const [form, setForm] = useState({
    ...journal,
    issn: journal.issn || "",
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    const res = await fetch(`/api/admin/journals/${journal.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      setSaved(true);
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl bg-white p-6 rounded-lg border border-slate-200 space-y-6">
      <h1 className="text-xl font-bold text-[#0f2a57] border-b border-slate-200 pb-3">
        {t.journalSettingsTitle} — {journal.abbreviation}
      </h1>

      {saved && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {t.savedSuccess}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">{t.journalName} *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">{t.abbreviation} *</label>
          <input
            type="text"
            required
            value={form.abbreviation}
            onChange={(e) => setForm({ ...form, abbreviation: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">ISSN</label>
          <input
            type="text"
            value={form.issn}
            onChange={(e) => setForm({ ...form, issn: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">{t.license}</label>
          <input
            type="text"
            value={form.licenseType}
            onChange={(e) => setForm({ ...form, licenseType: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">{t.coverColor}</label>
          <input
            type="text"
            value={form.coverColor}
            onChange={(e) => setForm({ ...form, coverColor: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{t.shortDesc}</label>
        <textarea
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
        />
      </div>

      {/* Visual Rich Text Editors replacing raw HTML textareas */}
      <div>
        <label className="block text-sm font-semibold text-slate-800 mb-1.5">
          {t.aboutJournal}
        </label>
        <RichTextEditor
          value={form.aboutHtml}
          onChange={(html) => setForm((prev) => ({ ...prev, aboutHtml: html }))}
          minHeight={160}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-800 mb-1.5">
          {t.authorGuidelines}
        </label>
        <RichTextEditor
          value={form.guidelinesHtml}
          onChange={(html) => setForm((prev) => ({ ...prev, guidelinesHtml: html }))}
          minHeight={180}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-800 mb-1.5">
          {t.editorialTeamSection}
        </label>
        <RichTextEditor
          value={form.editorialTeamHtml}
          onChange={(html) => setForm((prev) => ({ ...prev, editorialTeamHtml: html }))}
          minHeight={180}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200 pt-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">{t.contactName}</label>
          <input
            type="text"
            value={form.contactName}
            onChange={(e) => setForm({ ...form, contactName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">{t.contactEmail}</label>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">{t.contactPhone}</label>
          <input
            type="text"
            value={form.contactPhone}
            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-5 py-2.5 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
      >
        {loading ? t.saving : t.saveSettings}
      </button>
    </form>
  );
}
