"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { type AdminLocale, getAdminTranslations } from "@/lib/i18n";

interface SiteSettingsData {
  siteName: string;
  minPasswordLength: number;
  contactName: string;
  contactEmail: string;
  privacyStatement: string;
  themeName: string;
  primaryColor: string;
  footerHtml: string;
  defaultLocale: string;
}

export function AdminSettingsClient({
  settings,
  locale,
}: {
  settings: SiteSettingsData;
  locale: AdminLocale;
}) {
  const router = useRouter();
  const t = getAdminTranslations(locale);
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    const res = await fetch("/api/admin/settings", {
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
    <form onSubmit={handleSubmit} className="max-w-3xl bg-white p-6 rounded-lg border border-slate-200 space-y-5">
      <h1 className="text-xl font-bold text-[#0f2a57] border-b border-slate-200 pb-3">
        {t.siteSettings}
      </h1>

      {saved && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {t.savedSuccess}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {locale === "en" ? "Site Name *" : "Sayt nomi *"}
        </label>
        <input
          type="text"
          required
          value={form.siteName}
          onChange={(e) => setForm({ ...form, siteName: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {locale === "en" ? "Principal Contact Name *" : "Asosiy mas'ul shaxs *"}
          </label>
          <input
            type="text"
            required
            value={form.contactName}
            onChange={(e) => setForm({ ...form, contactName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {locale === "en" ? "Principal Contact Email *" : "Asosiy aloqa emaili *"}
          </label>
          <input
            type="email"
            required
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {locale === "en" ? "Min Password Length" : "Minimal parol uzunligi"}
          </label>
          <input
            type="number"
            min={4}
            max={32}
            value={form.minPasswordLength}
            onChange={(e) => setForm({ ...form, minPasswordLength: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {locale === "en" ? "Default Locale" : "Asosiy til"}
          </label>
          <select
            value={form.defaultLocale}
            onChange={(e) => setForm({ ...form, defaultLocale: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
          >
            <option value="uz">O&apos;zbekcha (uz)</option>
            <option value="ru">Русский (ru)</option>
            <option value="en">English (en)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {locale === "en" ? "Theme Color" : "Tema rangi"}
          </label>
          <input
            type="text"
            value={form.primaryColor}
            onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {locale === "en" ? "Privacy Statement" : "Maxfiylik siyosati"}
        </label>
        <textarea
          rows={3}
          value={form.privacyStatement}
          onChange={(e) => setForm({ ...form, privacyStatement: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-5 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
      >
        {loading ? t.saving : t.save}
      </button>
    </form>
  );
}
