"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Atom,
  FilePlus2,
  Globe,
  LogOut,
  Menu,
  Search,
  Shield,
  User as UserIcon,
  X,
} from "lucide-react";
import { LOCALES, type Locale, getTranslations } from "@/lib/i18n";

export interface HeaderUser {
  id: number;
  username: string;
  givenName: string;
  familyName: string;
  isSiteAdmin: boolean;
}

interface PublicHeaderProps {
  siteName: string;
  locale: Locale;
  user: HeaderUser | null;
  journalSlug?: string;
  journalTitle?: string;
}

export function PublicHeader({
  siteName,
  locale,
  user,
  journalSlug,
  journalTitle,
}: PublicHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const t = getTranslations(locale);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLocaleChange(newLocale: Locale) {
    await fetch("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: newLocale }),
    });
    router.refresh();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const baseNav = journalSlug
    ? [
        { href: `/journals/${journalSlug}`, label: t.home, exact: true },
        { href: `/journals/${journalSlug}/issue/current`, label: t.currentIssue },
        { href: `/journals/${journalSlug}/issue/archive`, label: t.archives },
        { href: `/journals/${journalSlug}/editorial-team`, label: t.editorialTeam },
        { href: `/journals/${journalSlug}/guidelines`, label: t.guidelines },
        { href: `/journals/${journalSlug}/about`, label: t.about },
        { href: `/journals/${journalSlug}/contact`, label: t.contact },
      ]
    : [
        { href: "/", label: t.home, exact: true },
        { href: "/#journals", label: t.journals },
        { href: "/search", label: t.search },
        { href: "/submit", label: t.submitArticle },
      ];

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href.split("#")[0]) && href !== "/";
  }

  return (
    <header className="w-full border-b border-slate-200 bg-white shadow-2xs">
      {/* Row 1: Top Utility Bar */}
      <div className="bg-[#0f2a57] text-white text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-semibold tracking-wide text-white hover:text-blue-200 transition-colors truncate whitespace-nowrap"
          >
            {siteName}
          </Link>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* Language Switcher */}
            <div className="flex items-center gap-1 border-r border-white/20 pr-3">
              <Globe className="w-3.5 h-3.5 text-blue-200 mr-0.5 hidden sm:inline" />
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => handleLocaleChange(loc.code)}
                  className={`px-1.5 py-0.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    locale === loc.code
                      ? "bg-white text-[#0f2a57]"
                      : "text-blue-100 hover:bg-white/15"
                  }`}
                >
                  {loc.code.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Auth / User Links */}
            {user ? (
              <div className="flex items-center gap-3 whitespace-nowrap">
                <Link
                  href={user.isSiteAdmin ? "/admin" : "/admin/journals/ijsir/submissions"}
                  className="inline-flex items-center gap-1.5 text-white hover:text-blue-200 font-medium"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.dashboard}</span>
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1 text-blue-100 hover:text-white"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{user.username}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-blue-200 hover:text-white cursor-pointer"
                  title={t.logout}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 whitespace-nowrap">
                <Link
                  href="/register"
                  className="text-white hover:text-blue-200 font-medium transition-colors"
                >
                  {t.register}
                </Link>
                <span className="text-white/40">|</span>
                <Link
                  href="/login"
                  className="text-white hover:text-blue-200 font-medium transition-colors"
                >
                  {t.login}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Brand Identity & Quick Actions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <Link
          href={journalSlug ? `/journals/${journalSlug}` : "/"}
          className="flex items-center gap-3.5 min-w-0"
        >
          <div className="w-11 h-11 rounded-lg bg-[#0f2a57] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Atom className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-base sm:text-xl font-bold text-[#0f2a57] leading-tight truncate">
              {journalTitle || siteName}
            </div>
            <div className="text-xs text-slate-500 truncate mt-0.5">
              {journalTitle ? siteName : t.siteSubtitle}
            </div>
          </div>
        </Link>

        {/* Right Quick Action Buttons */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {journalSlug && (
            <Link
              href={`/submit?journal=${journalSlug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#0f2a57] text-[#0f2a57] text-sm font-semibold hover:bg-blue-50 transition-colors whitespace-nowrap"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>{t.submitArticle}</span>
            </Link>
          )}
          <Link
            href={journalSlug ? `/search?journal=${journalSlug}` : "/search"}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] transition-colors whitespace-nowrap shadow-2xs"
          >
            <Search className="w-4 h-4" />
            <span>{t.search}</span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Row 3: Crisp Single-Line Desktop Navigation Bar */}
      <div className="hidden lg:block border-t border-slate-200 bg-slate-50/70">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
          {baseNav.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? "border-[#0f2a57] text-[#0f2a57] font-semibold bg-white"
                    : "border-transparent text-slate-700 font-medium hover:text-[#0f2a57] hover:bg-white/80"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-slate-50 px-4 py-3 space-y-1">
          {baseNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm font-medium ${
                isActive(item.href, item.exact)
                  ? "bg-[#0f2a57] text-white"
                  : "text-slate-700 hover:bg-white hover:text-[#0f2a57]"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={journalSlug ? `/search?journal=${journalSlug}` : "/search"}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-[#0f2a57] hover:bg-white"
          >
            <Search className="w-4 h-4" />
            {t.search}
          </Link>
        </div>
      )}
    </header>
  );
}
