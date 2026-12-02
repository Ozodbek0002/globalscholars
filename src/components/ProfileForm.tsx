"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ProfileFormProps {
  user: {
    username: string;
    email: string;
    givenName: string;
    familyName: string;
    preferredName: string | null;
    affiliation: string | null;
    country: string | null;
    orcid: string | null;
  };
}

export function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    givenName: user.givenName,
    familyName: user.familyName,
    preferredName: user.preferredName || "",
    affiliation: user.affiliation || "",
    country: user.country || "UZ",
    orcid: user.orcid || "",
    newPassword: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setMessage("Profil muvaffaqiyatli saqlandi.");
      setForm((prev) => ({ ...prev, newPassword: "" }));
      router.refresh();
    } else {
      setMessage("Xatolik yuz berdi.");
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white border border-slate-200 rounded-lg p-6">
      {message && (
        <div className="p-3 rounded bg-blue-50 border border-blue-200 text-sm text-[#0f2a57]">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Username</label>
          <input
            type="text"
            disabled
            value={user.username}
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm bg-slate-100 text-slate-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Email</label>
          <input
            type="text"
            disabled
            value={user.email}
            className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm bg-slate-100 text-slate-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Ism / Given Name *</label>
          <input
            type="text"
            required
            value={form.givenName}
            onChange={(e) => setForm({ ...form, givenName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Familiya / Family Name *</label>
          <input
            type="text"
            required
            value={form.familyName}
            onChange={(e) => setForm({ ...form, familyName: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Affiliation</label>
          <input
            type="text"
            value={form.affiliation}
            onChange={(e) => setForm({ ...form, affiliation: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">ORCID iD</label>
          <input
            type="text"
            value={form.orcid}
            onChange={(e) => setForm({ ...form, orcid: e.target.value })}
            placeholder="0000-0000-0000-0000"
            className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Yangi parol (o&apos;zgartirish uchun kiriting)
        </label>
        <input
          type="password"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          placeholder="Kamida 6 ta belgi"
          className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-5 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] disabled:opacity-60 cursor-pointer"
      >
        {loading ? "Saqlanmoqda..." : "Saqlash"}
      </button>
    </form>
  );
}
