"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Atom,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  Globe,
  Info,
  Layers,
  LogOut,
  Settings,
  Shield,
  Trash2,
  User as UserIcon,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { type AdminLocale, getAdminTranslations } from "@/lib/i18n";
import { ConfirmModal } from "@/components/ConfirmModal";

export interface AdminJournalNav {
  id: number;
  slug: string;
  name: string;
  abbreviation: string;
}

export interface AdminTask {
  id: number;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

interface AdminShellProps {
  siteName: string;
  locale: AdminLocale;
  user: {
    id: number;
    username: string;
    givenName: string;
    familyName: string;
    isSiteAdmin: boolean;
  };
  journals: AdminJournalNav[];
  currentJournalSlug?: string;
  tasks: AdminTask[];
  children: React.ReactNode;
}

export function AdminShell({
  siteName,
  locale,
  user,
  journals,
  currentJournalSlug,
  tasks,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const t = getAdminTranslations(locale);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [localTasks, setLocalTasks] = useState<AdminTask[]>(tasks);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState<AdminTask | null>(null);
  const [deletingTask, setDeletingTask] = useState(false);

  const unreadCount = localTasks.filter((task) => !task.isRead).length;
  const activeJournal = journals.find((j) => j.slug === currentJournalSlug);

  async function handleLocaleSwitch(nextLocale: AdminLocale) {
    if (nextLocale === locale) return;
    await fetch("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: nextLocale }),
    });
    router.refresh();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function markTaskRead(id: number) {
    await fetch("/api/admin/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isRead: true }),
    });
    setLocalTasks((prev) => prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)));
  }

  async function confirmDeleteTask() {
    if (!deleteTaskTarget) return;
    setDeletingTask(true);
    await fetch(`/api/admin/tasks?id=${deleteTaskTarget.id}`, { method: "DELETE" });
    setLocalTasks((prev) => prev.filter((item) => item.id !== deleteTaskTarget.id));
    setDeletingTask(false);
    setDeleteTaskTarget(null);
  }

  const journalNavItems = currentJournalSlug
    ? [
        {
          href: `/admin/journals/${currentJournalSlug}/submissions`,
          label: t.submissions,
          icon: FileText,
        },
        {
          href: `/admin/journals/${currentJournalSlug}/issues`,
          label: t.issues,
          icon: BookOpen,
        },
        {
          href: `/admin/journals/${currentJournalSlug}/settings`,
          label: t.settings,
          icon: Settings,
        },
        {
          href: `/admin/journals/${currentJournalSlug}/users`,
          label: t.usersRoles,
          icon: Users,
        },
        {
          href: `/admin/journals/${currentJournalSlug}/stats`,
          label: t.statistics,
          icon: BarChart3,
        },
        {
          href: `/admin/journals/${currentJournalSlug}/tools`,
          label: t.tools,
          icon: Wrench,
        },
      ]
    : [];

  const siteAdminNavItems = [
    { href: "/admin", label: t.siteAdmin, icon: Shield },
    { href: "/admin/journals", label: t.hostedJournals, icon: Layers },
    { href: "/admin/settings", label: t.siteSettings, icon: Settings },
    { href: "/admin/system", label: t.systemInfo, icon: Info },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      {/* Top Dark Navy Bar */}
      <header className="bg-[#0f2a57] text-white h-14 px-4 sm:px-6 flex items-center justify-between border-b border-[#163b7a] sticky top-0 z-30">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <Link href="/admin" className="flex items-center gap-2 font-bold text-sm sm:text-base shrink-0">
            <Atom className="w-6 h-6 text-blue-300" />
            <span className="hidden lg:inline">{siteName}</span>
          </Link>

          {/* Context / Journal Switcher */}
          <div className="relative">
            <select
              value={currentJournalSlug || "__site__"}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "__site__") {
                  router.push("/admin");
                } else {
                  router.push(`/admin/journals/${val}/submissions`);
                }
              }}
              className="appearance-none bg-[#163b7a] text-white text-xs sm:text-sm font-medium pl-3 pr-8 py-1.5 rounded border border-white/20 focus:outline-none cursor-pointer max-w-[200px] sm:max-w-[240px] truncate"
            >
              {user.isSiteAdmin && (
                <option value="__site__">{t.siteAdmin}</option>
              )}
              {journals.map((j) => (
                <option key={j.id} value={j.slug}>
                  {j.abbreviation} — {j.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-blue-200 absolute right-2 top-2 pointer-events-none" />
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* Admin UZ / EN Language Switcher */}
          <div className="flex items-center gap-1 bg-[#163b7a] px-1.5 py-1 rounded border border-white/15">
            <Globe className="w-3.5 h-3.5 text-blue-200 hidden sm:inline mr-0.5" />
            {(["uz", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLocaleSwitch(code)}
                className={`px-2 py-0.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  locale === code
                    ? "bg-white text-[#0f2a57]"
                    : "text-blue-100 hover:bg-white/15"
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <Link
            href={currentJournalSlug ? `/journals/${currentJournalSlug}` : "/"}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs text-blue-200 hover:text-white"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.viewSite}</span>
          </Link>

          {/* Tasks Bell */}
          <button
            type="button"
            onClick={() => setTasksOpen(true)}
            className="relative p-1.5 rounded hover:bg-white/10 cursor-pointer"
            title={t.tasksTitle}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-amber-500 text-[10px] font-bold text-white leading-none">
                {unreadCount}
              </span>
            )}
          </button>

          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-blue-100 hover:text-white"
          >
            <UserIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{user.username}</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded hover:bg-white/10 text-blue-200 hover:text-white cursor-pointer"
            title={t.logout}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Left Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col shrink-0">
          {activeJournal && (
            <div className="p-4 border-b border-slate-200 bg-slate-50">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">
                {t.activeJournal}
              </div>
              <div className="text-sm font-bold text-[#0f2a57] mt-0.5 truncate">
                {activeJournal.abbreviation}
              </div>
              <div className="text-xs text-slate-600 truncate">{activeJournal.name}</div>
            </div>
          )}

          <nav className="p-3 space-y-1 flex-1">
            {currentJournalSlug ? (
              <>
                {journalNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#0f2a57] text-white"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                {user.isSiteAdmin && (
                  <div className="pt-4 mt-4 border-t border-slate-200">
                    <Link
                      href="/admin"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100"
                    >
                      <Shield className="w-4 h-4 shrink-0" />
                      <span>{t.administration}</span>
                    </Link>
                  </div>
                )}
              </>
            ) : (
              siteAdminNavItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#0f2a57] text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })
            )}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto min-w-0">
          {children}
        </main>
      </div>

      {/* Tasks Modal */}
      {tasksOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0f2a57]">
                {t.tasksTitle} ({unreadCount} {t.unread})
              </h3>
              <button
                type="button"
                onClick={() => setTasksOpen(false)}
                className="p-1 rounded hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto divide-y divide-slate-200">
              {localTasks.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">
                  {t.noTasks}
                </p>
              ) : (
                localTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`py-3 flex items-start justify-between gap-4 ${
                      task.isRead ? "opacity-60" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900">
                        {task.linkUrl ? (
                          <Link
                            href={task.linkUrl}
                            onClick={() => setTasksOpen(false)}
                            className="text-[#0f2a57] hover:underline"
                          >
                            {task.title}
                          </Link>
                        ) : (
                          task.title
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{task.message}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!task.isRead && (
                        <button
                          type="button"
                          onClick={() => markTaskRead(task.id)}
                          className="p-1.5 rounded border border-slate-200 hover:bg-emerald-50 text-emerald-700 cursor-pointer"
                          title="Mark Read"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTaskTarget(task)}
                        className="p-1.5 rounded border border-slate-200 hover:bg-red-50 text-red-600 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteTaskTarget)}
        title={locale === "en" ? "Delete Notification" : "Bildirishnomani o'chirish"}
        description={
          deleteTaskTarget
            ? locale === "en"
              ? `Are you sure you want to delete "${deleteTaskTarget.title}"?`
              : `Haqiqatan ham «${deleteTaskTarget.title}» vazifasini o'chirmoqchimisiz?`
            : ""
        }
        confirmLabel={locale === "en" ? "Yes, delete" : "Ha, o'chirish"}
        cancelLabel={t.cancel}
        loading={deletingTask}
        onConfirm={confirmDeleteTask}
        onCancel={() => setDeleteTaskTarget(null)}
      />
    </div>
  );
}
