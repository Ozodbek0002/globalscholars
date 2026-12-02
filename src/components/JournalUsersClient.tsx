"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { type AdminLocale, getAdminTranslations, getRoleLabel } from "@/lib/i18n";
import { ConfirmModal } from "@/components/ConfirmModal";

interface RoleRow {
  id: number;
  role: string;
  user: {
    id: number;
    username: string;
    email: string;
    givenName: string;
    familyName: string;
    managedPassword: string | null;
  };
}

const ROLES = [
  "JOURNAL_MANAGER",
  "EDITOR",
  "SECTION_EDITOR",
  "REVIEWER",
  "COPYEDITOR",
  "LAYOUT_EDITOR",
  "AUTHOR",
  "READER",
];

const ROLE_COLORS: Record<string, string> = {
  JOURNAL_MANAGER: "bg-indigo-50 text-indigo-800 border-indigo-200",
  EDITOR: "bg-blue-50 text-[#0f2a57] border-blue-200",
  SECTION_EDITOR: "bg-sky-50 text-sky-800 border-sky-200",
  REVIEWER: "bg-amber-50 text-amber-800 border-amber-200",
  COPYEDITOR: "bg-purple-50 text-purple-800 border-purple-200",
  LAYOUT_EDITOR: "bg-teal-50 text-teal-800 border-teal-200",
  AUTHOR: "bg-emerald-50 text-emerald-800 border-emerald-200",
  READER: "bg-slate-100 text-slate-700 border-slate-200",
};

function generateRandomPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function JournalUsersClient({
  journalId,
  roles,
  locale,
}: {
  journalId: number;
  roles: RoleRow[];
  locale: AdminLocale;
}) {
  const router = useRouter();
  const t = getAdminTranslations(locale);
  const [showAdd, setShowAdd] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    username: "",
    email: "",
    givenName: "",
    familyName: "",
    password: "",
    role: "REVIEWER",
  });
  const [showNewPass, setShowNewPass] = useState(true);

  const [editingRow, setEditingRow] = useState<RoleRow | null>(null);
  const [editForm, setEditForm] = useState({
    username: "",
    email: "",
    givenName: "",
    familyName: "",
    password: "",
    role: "REVIEWER",
  });
  const [showEditPass, setShowEditPass] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteRoleTarget, setDeleteRoleTarget] = useState<RoleRow | null>(null);
  const [deletingRole, setDeletingRole] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ journalId, ...form }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Xatolik");
      return;
    }
    setShowAdd(false);
    setForm({
      username: "",
      email: "",
      givenName: "",
      familyName: "",
      password: "",
      role: "REVIEWER",
    });
    router.refresh();
  }

  function openEdit(row: RoleRow) {
    setError("");
    setEditingRow(row);
    setEditForm({
      username: row.user.username,
      email: row.user.email,
      givenName: row.user.givenName,
      familyName: row.user.familyName,
      password: row.user.managedPassword || "",
      role: row.role,
    });
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingRow) return;
    setError("");
    setSaving(true);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: editingRow.user.id,
        roleId: editingRow.id,
        ...editForm,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Xatolik");
      return;
    }
    setEditingRow(null);
    router.refresh();
  }

  async function confirmRemoveRole() {
    if (!deleteRoleTarget) return;
    setDeletingRole(true);
    await fetch(`/api/admin/users?roleId=${deleteRoleTarget.id}`, { method: "DELETE" });
    setDeletingRole(false);
    setDeleteRoleTarget(null);
    router.refresh();
  }

  async function copyPassword(rowId: number, pass: string) {
    await navigator.clipboard.writeText(pass);
    setCopiedId(rowId);
    setTimeout(() => setCopiedId(null), 1500);
  }

  const passLabel = locale === "en" ? "Password" : "Parol";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#0f2a57]">{t.usersRoles}</h1>
        <button
          type="button"
          onClick={() => {
            setError("");
            setShowAdd((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.addUserRole}
        </button>
      </div>

      {error && !editingRow && (
        <div className="p-3 rounded bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Create / Assign User Form */}
      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white p-5 rounded-lg border border-slate-200 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 className="font-bold text-sm text-[#0f2a57]">{t.addUserRole}</h2>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.givenName} *
              </label>
              <input
                type="text"
                required
                placeholder={t.givenName}
                value={form.givenName}
                onChange={(e) => setForm({ ...form, givenName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.familyName} *
              </label>
              <input
                type="text"
                required
                placeholder={t.familyName}
                value={form.familyName}
                onChange={(e) => setForm({ ...form, familyName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.email} *
              </label>
              <input
                type="email"
                required
                placeholder={t.email}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.username} *
              </label>
              <input
                type="text"
                required
                placeholder="login_nomi"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {passLabel} *
              </label>
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <input
                    type={showNewPass ? "text" : "password"}
                    required
                    placeholder={locale === "en" ? "Set password" : "Parol kiriting"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full pl-3 pr-8 py-2 border border-slate-300 rounded text-sm font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((p) => !p)}
                    className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, password: generateRandomPassword() })}
                  title={locale === "en" ? "Generate password" : "Tasodifiy parol"}
                  className="px-2.5 py-2 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.role} *
              </label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {getRoleLabel(r, locale)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
          >
            {saving ? t.saving : t.saveUserRole}
          </button>
        </form>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto shadow-2xs">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">{t.name}</th>
              <th className="px-4 py-3">{t.username}</th>
              <th className="px-4 py-3">{passLabel}</th>
              <th className="px-4 py-3">{t.email}</th>
              <th className="px-4 py-3">{t.role}</th>
              <th className="px-4 py-3 text-right">{t.action}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {roles.map((r) => {
              const isRevealed = Boolean(revealedIds[r.id]);
              const passText = r.user.managedPassword;
              return (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                    {r.user.givenName} {r.user.familyName}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-800 whitespace-nowrap">
                    {r.user.username}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {passText ? (
                      <div className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                        <span className="font-mono text-xs text-slate-800 min-w-[74px]">
                          {isRevealed ? passText : "••••••••"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
                          }
                          className="text-slate-500 hover:text-[#0f2a57] cursor-pointer"
                          title={isRevealed ? "Hide" : "Show"}
                        >
                          {isRevealed ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyPassword(r.id, passText)}
                          className="text-slate-500 hover:text-[#0f2a57] cursor-pointer"
                          title="Copy"
                        >
                          {copiedId === r.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        {locale === "en" ? "Not set" : "Kiritilmagan"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{r.user.email}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                        ROLE_COLORS[r.role] || "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {getRoleLabel(r.role, locale)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        className="p-1.5 rounded border border-slate-200 text-[#0f2a57] hover:bg-blue-50 cursor-pointer"
                        title={locale === "en" ? "Edit Login & Password" : "Login va parolni tahrirlash"}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteRoleTarget(r)}
                        className="p-1.5 rounded border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Remove Role"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit Credentials Modal */}
      {editingRow && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-[#0f2a57] flex items-center gap-2">
                <KeyRound className="w-4 h-4" />
                {locale === "en"
                  ? "Edit User Login, Password & Role"
                  : "Foydalanuvchi login, parol va rolini tahrirlash"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="p-1 rounded hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.givenName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.givenName}
                    onChange={(e) => setEditForm({ ...editForm, givenName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.familyName} *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.familyName}
                    onChange={(e) => setEditForm({ ...editForm, familyName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.email} *
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.username} *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.username}
                    onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {passLabel}
                  </label>
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <input
                        type={showEditPass ? "text" : "password"}
                        value={editForm.password}
                        onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                        placeholder={locale === "en" ? "New password" : "Yangi parol"}
                        className="w-full pl-3 pr-8 py-2 border border-slate-300 rounded text-sm font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowEditPass((p) => !p)}
                        className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showEditPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditForm({ ...editForm, password: generateRandomPassword() })
                      }
                      className="px-2.5 py-2 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer"
                      title={locale === "en" ? "Generate" : "Yaratish"}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.role} *
                </label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {getRoleLabel(r, locale)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRow(null)}
                  className="px-4 py-2 rounded border border-slate-300 text-sm cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
                >
                  {saving ? t.saving : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteRoleTarget)}
        title={locale === "en" ? "Remove User Role" : "Foydalanuvchi rolini olib tashlash"}
        description={
          deleteRoleTarget
            ? locale === "en"
              ? `Are you sure you want to remove the "${getRoleLabel(deleteRoleTarget.role, locale)}" role from ${deleteRoleTarget.user.givenName} ${deleteRoleTarget.user.familyName} (${deleteRoleTarget.user.username})?`
              : `Haqiqatan ham ${deleteRoleTarget.user.givenName} ${deleteRoleTarget.user.familyName} (${deleteRoleTarget.user.username}) foydalanuvchisidan «${getRoleLabel(deleteRoleTarget.role, locale)}» rolini olib tashlamoqchimisiz?`
            : ""
        }
        confirmLabel={locale === "en" ? "Yes, remove" : "Ha, olib tashlash"}
        cancelLabel={t.cancel}
        loading={deletingRole}
        onConfirm={confirmRemoveRole}
        onCancel={() => setDeleteRoleTarget(null)}
      />
    </div>
  );
}
