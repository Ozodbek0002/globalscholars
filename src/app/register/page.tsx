"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Atom } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    givenName: "",
    familyName: "",
    affiliation: "",
    country: "UZ",
    email: "",
    username: "",
    password: "",
    repeatPassword: "",
    websiteUrl: "", // honeypot anti-spam
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.password !== form.repeatPassword) {
      setError("Parollar mos kelmadi");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/");
      router.refresh();
    } catch {
      setError("Network error");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
        <Link href="/" className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#0f2a57] text-white shadow-md mb-3">
          <Atom className="w-7 h-7" />
        </Link>
        <h1 className="text-2xl font-bold text-[#0f2a57]">Ro&apos;yxatdan o&apos;tish / Register</h1>
        <p className="mt-1 text-sm text-slate-600">Global Scholars Scientific Publishing</p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-sm border border-slate-200 rounded-lg sm:px-8">
          {error && (
            <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Hidden anti-spam honeypot */}
            <input
              type="text"
              name="websiteUrl"
              value={form.websiteUrl}
              onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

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
                <label className="block text-sm font-medium text-slate-700 mb-1">Ish joyi / Affiliation</label>
                <input
                  type="text"
                  value={form.affiliation}
                  onChange={(e) => setForm({ ...form, affiliation: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mamlakat / Country</label>
                <select
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
                >
                  <option value="UZ">Uzbekistan</option>
                  <option value="KZ">Kazakhstan</option>
                  <option value="KG">Kyrgyzstan</option>
                  <option value="RU">Russia</option>
                  <option value="TR">Turkey</option>
                  <option value="US">United States</option>
                  <option value="GB">United Kingdom</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Username *</label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Parol *</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Parolni tasdiqlang *</label>
                <input
                  type="password"
                  required
                  value={form.repeatPassword}
                  onChange={(e) => setForm({ ...form, repeatPassword: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Saqlanmoqda..." : "Ro'yxatdan o'tish"}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between text-sm">
            <Link href="/login" className="text-[#0f2a57] font-medium hover:underline">
              Hisobingiz bormi? Kirish
            </Link>
            <Link href="/" className="text-slate-500 hover:text-slate-700">
              Bosh sahifa
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
