"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileUp } from "lucide-react";

interface JournalOption {
  id: number;
  slug: string;
  name: string;
  abbreviation: string;
  sections: { id: number; title: string }[];
}

export function SubmitForm({
  journals,
  defaultJournalSlug,
  userEmail,
  userName,
  userAffiliation,
}: {
  journals: JournalOption[];
  defaultJournalSlug?: string;
  userEmail: string;
  userName: string;
  userAffiliation: string;
}) {
  const router = useRouter();
  const initialJournal =
    journals.find((j) => j.slug === defaultJournalSlug) || journals[0];

  const [journalId, setJournalId] = useState<number>(initialJournal?.id || 0);
  const [sectionId, setSectionId] = useState<number>(
    initialJournal?.sections[0]?.id || 0
  );
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [keywords, setKeywords] = useState("");
  const [language, setLanguage] = useState("uz");
  const [referencesText, setReferencesText] = useState("");
  const [authorName, setAuthorName] = useState(userName);
  const [authorEmail, setAuthorEmail] = useState(userEmail);
  const [authorAffiliation, setAuthorAffiliation] = useState(userAffiliation);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successId, setSuccessId] = useState<number | null>(null);

  const selectedJournal = journals.find((j) => j.id === journalId);

  function handleJournalChange(newId: number) {
    setJournalId(newId);
    const j = journals.find((item) => item.id === newId);
    setSectionId(j?.sections[0]?.id || 0);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData();
    formData.append("journalId", String(journalId));
    if (sectionId) formData.append("sectionId", String(sectionId));
    formData.append("title", title);
    formData.append("subtitle", subtitle);
    formData.append("abstract", abstract);
    formData.append("keywords", keywords);
    formData.append("language", language);
    formData.append("referencesText", referencesText);
    formData.append(
      "authorsJson",
      JSON.stringify([
        {
          name: authorName,
          email: authorEmail,
          affiliation: authorAffiliation,
        },
      ])
    );
    if (file) {
      formData.append("file", file);
    }

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Xatolik yuz berdi");
        setLoading(false);
        return;
      }
      setSuccessId(data.submission.id);
      setLoading(false);
      router.refresh();
    } catch {
      setError("Tarmoq xatoligi");
      setLoading(false);
    }
  }

  if (successId) {
    return (
      <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-lg text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
        <h2 className="text-xl font-bold text-emerald-900">
          Maqola muvaffaqiyatli yuborildi! (ID: #{successId})
        </h2>
        <p className="text-sm text-emerald-800">
          Sizning maqolangiz tahririyat ko&apos;rigiga (Submission bosqichi) qabul qilindi.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setSuccessId(null);
              setTitle("");
              setAbstract("");
              setKeywords("");
              setFile(null);
            }}
            className="px-4 py-2 rounded bg-[#0f2a57] text-white text-sm font-semibold cursor-pointer"
          >
            Yana maqola yuborish
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-slate-200 rounded-lg p-6">
      {error && (
        <div className="p-3 rounded bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Jurnal / Konferensiya *
          </label>
          <select
            value={journalId}
            onChange={(e) => handleJournalChange(Number(e.target.value))}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
          >
            {journals.map((j) => (
              <option key={j.id} value={j.id}>
                {j.abbreviation} — {j.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Bo&apos;lim / Section
          </label>
          <select
            value={sectionId}
            onChange={(e) => setSectionId(Number(e.target.value))}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
          >
            {(selectedJournal?.sections || []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Maqola sarlavhasi / Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Til / Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
          >
            <option value="uz">O&apos;zbekcha</option>
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Qo&apos;shimcha sarlavha / Subtitle
        </label>
        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Annotatsiya / Abstract *
        </label>
        <textarea
          required
          rows={5}
          value={abstract}
          onChange={(e) => setAbstract(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Kalit so&apos;zlar / Keywords (vergul bilan ajrating)
        </label>
        <input
          type="text"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="innovatsiya, iqtisodiyot, raqamlashtirish"
          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200 pt-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Muallif F.I.Sh. *
          </label>
          <input
            type="text"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Muallif Email *
          </label>
          <input
            type="email"
            required
            value={authorEmail}
            onChange={(e) => setAuthorEmail(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            OTM / Tashkilot
          </label>
          <input
            type="text"
            value={authorAffiliation}
            onChange={(e) => setAuthorAffiliation(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Foydalanilgan adabiyotlar / References
        </label>
        <textarea
          rows={3}
          value={referencesText}
          onChange={(e) => setReferencesText(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1">
          Maqola fayli (PDF / DOCX)
        </label>
        <label className="flex items-center gap-3 px-4 py-3 border-2 border-dashed border-slate-300 rounded-md cursor-pointer hover:border-[#0f2a57] bg-slate-50">
          <FileUp className="w-5 h-5 text-[#0f2a57]" />
          <span className="text-sm text-slate-600">
            {file ? file.name : "Faylni tanlang..."}
          </span>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2.5 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] disabled:opacity-60 cursor-pointer"
      >
        {loading ? "Yuborilmoqda..." : "Maqolani yuborish"}
      </button>
    </form>
  );
}
