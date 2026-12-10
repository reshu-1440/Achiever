"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  CheckSquare,
  Code2,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Lock,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Sun,
  X,
} from "lucide-react";

import { ReminderWatcher } from "@/components/layout/ReminderWatcher";

interface AppShellProps {
  children: React.ReactNode;
  initialTheme: "dark" | "light";
  initialLightMode: boolean;
  initialReminderEnabled: boolean;
  initialReminderTime: string;
  passcodeEnabled: boolean;
}

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: CheckSquare, phase: 1 },
  { href: "/dsa", label: "DSA", icon: Code2, phase: 1 },
  { href: "/aiml", label: "AI / ML", icon: BookOpen, phase: 1 },
  { href: "/english", label: "English", icon: MessageSquare, phase: 1 },
  { href: "/projects", label: "Projects", icon: FolderGit2, phase: 1 },
  { href: "/internships", label: "Internships", icon: Briefcase, phase: 1 },
  { href: "/dashboard", label: "Progress", icon: LayoutDashboard, phase: 1 },
  { href: "/settings", label: "Settings", icon: Settings, phase: 1 },
];

export function AppShell({
  children,
  initialTheme,
  initialLightMode,
  initialReminderEnabled,
  initialReminderTime,
  passcodeEnabled,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<"dark" | "light">(initialTheme);
  const [lightMode, setLightMode] = useState<boolean>(initialLightMode);
  const [toggling, setToggling] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingNav, setPendingNav] = useState<{
    target: string;
    from: string;
  } | null>(null);
  const navigatingTo =
    pendingNav && pendingNav.from === pathname ? pendingNav.target : null;

  async function handleLockApp() {
    await fetch("/api/auth/unlock", { method: "DELETE" });
    router.push("/unlock");
    router.refresh();
  }

  if (pathname === "/unlock") {
    return <main className="min-h-screen bg-bg text-text">{children}</main>;
  }

  async function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: nextTheme }),
      });
    } catch (err) {
      console.error("Failed to persist theme:", err);
    }
  }

  async function toggleExamMode() {
    if (toggling) return;
    setToggling(true);
    const next = !lightMode;
    setLightMode(next);
    try {
      await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lightMode: next }),
      });
      // Notify TodayDashboard or refresh server components so today's plan updates immediately
      window.dispatchEvent(new CustomEvent("achiever:plan-updated"));
      router.refresh();
    } catch (err) {
      console.error("Failed to toggle exam mode:", err);
      setLightMode(!next);
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col sm:flex-row bg-bg text-text">
      {/* Desktop (>=1024px) 248px Sidebar & Tablet (640-1023px) Icon Rail */}
      <aside className="hidden sm:flex sm:w-16 lg:w-[248px] sm:flex-col sm:fixed sm:inset-y-0 sm:left-0 border-r border-border bg-bg py-6 z-30">
        <div className="px-3 lg:px-5 mb-8 flex items-center justify-center lg:justify-start">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <div className="h-7 w-7 shrink-0 rounded-[6px] bg-text text-bg flex items-center justify-center font-serif font-semibold text-base leading-none">
              A
            </div>
            <div className="hidden lg:block min-w-0">
              <div className="text-[15px] font-semibold leading-tight tracking-[-0.01em] text-text">
                Achiever
              </div>
              <div className="font-mono text-[12px] text-text-3 leading-tight mt-0.5">
                6-Month Prep OS
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-0">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = (navigatingTo ?? pathname) === item.href;
            const isPending = navigatingTo === item.href && pathname !== item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  if (item.href !== pathname) {
                    setPendingNav({ target: item.href, from: pathname });
                  }
                }}
                className={`relative flex items-center justify-center lg:justify-between px-3 lg:px-5 py-2 text-[14px] transition-colors duration-120 ease-out border-l-2 ${
                  active
                    ? "border-accent text-text font-medium"
                    : "border-transparent text-text-2 hover:text-text font-normal"
                } ${isPending ? "opacity-75" : ""}`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  <span className="hidden lg:inline">{item.label}</span>
                </span>
                {item.phase > 1 && (
                  <span className="hidden lg:inline-block font-mono text-[10px] leading-none px-1.5 py-0.5 rounded-full border border-border text-text-3 tabular-nums">
                    P{item.phase}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="pt-3 mx-3 lg:mx-5 border-t border-border space-y-1">
          <button
            type="button"
            onClick={toggleExamMode}
            disabled={toggling}
            className="w-full flex items-center justify-center lg:justify-between py-2 text-[13px] text-text-2 hover:text-text transition-colors duration-120 ease-out disabled:opacity-60"
            title="Cuts daily plan to ~2 hours for college exams or heavy days"
            aria-label="Exam / Light Mode"
          >
            <span className="flex items-center gap-2.5">
              <GraduationCap className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span className="hidden lg:inline">Exam / Light Mode</span>
            </span>
            <span
              className={`hidden lg:inline font-mono text-[12px] tabular-nums ${
                lightMode ? "text-accent font-medium" : "text-text-3"
              }`}
            >
              {lightMode ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-center lg:justify-between py-2 text-[13px] text-text-2 hover:text-text transition-colors duration-120 ease-out"
            title={`Theme: ${theme}`}
            aria-label="Theme"
          >
            <span className="flex items-center gap-2.5">
              {theme === "dark" ? (
                <Moon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              ) : (
                <Sun className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              )}
              <span className="hidden lg:inline">Theme</span>
            </span>
            <span className="hidden lg:inline font-mono text-[12px] capitalize text-text-3">
              {theme}
            </span>
          </button>

          {passcodeEnabled && (
            <button
              type="button"
              onClick={handleLockApp}
              className="w-full flex items-center justify-center lg:justify-between py-2 text-[13px] text-text-3 hover:text-hard transition-colors duration-120 ease-out"
              title="Lock workspace"
            >
              <span className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span className="hidden lg:inline">Lock App</span>
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile (<640px) Top Bar with Menu Button */}
      <header className="sm:hidden sticky top-0 z-30 border-b border-border bg-bg">
        <div className="flex items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileMenuOpen(false)}>
            <div className="h-7 w-7 rounded-[6px] bg-text text-bg flex items-center justify-center font-serif font-semibold text-base leading-none">
              A
            </div>
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-text">
              Achiever
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleExamMode}
              disabled={toggling}
              className={`flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-xs font-mono border transition-colors duration-120 ease-out ${
                lightMode
                  ? "border-accent text-accent bg-accent-soft"
                  : "border-border text-text-2 hover:text-text"
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{lightMode ? "Exam ON" : "Exam"}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-[6px] border border-border text-text-2 hover:text-text transition-colors duration-120 ease-out"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-[6px] border border-border text-text-2 hover:text-text transition-colors duration-120 ease-out"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-border bg-surface px-5 py-3 space-y-1">
            <nav className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = (navigatingTo ?? pathname) === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (item.href !== pathname) {
                        setPendingNav({ target: item.href, from: pathname });
                      }
                    }}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between py-2 pl-3 pr-1 text-[14px] border-l-2 transition-colors duration-120 ease-out ${
                      active
                        ? "border-accent text-text font-medium"
                        : "border-transparent text-text-2 hover:text-text"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                      {item.label}
                    </span>
                    {item.phase > 1 && (
                      <span className="font-mono text-[10px] leading-none px-1.5 py-0.5 rounded-full border border-border text-text-3 tabular-nums">
                        P{item.phase}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-2 mt-2 border-t border-border space-y-0.5">
              <button
                type="button"
                onClick={toggleExamMode}
                disabled={toggling}
                className="w-full flex items-center justify-between py-2 text-[13px] text-text-2 hover:text-text transition-colors duration-120 ease-out"
                title="Cuts daily plan to ~2 hours for college exams or heavy days"
              >
                <span className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  Exam / Light Mode
                </span>
                <span className={`font-mono text-[12px] ${lightMode ? "text-accent font-medium" : "text-text-3"}`}>
                  {lightMode ? "ON" : "OFF"}
                </span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="w-full flex items-center justify-between py-2 text-[13px] text-text-2 hover:text-text transition-colors duration-120 ease-out"
              >
                <span className="flex items-center gap-2.5">
                  {theme === "dark" ? (
                    <Moon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  ) : (
                    <Sun className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  )}
                  Theme
                </span>
                <span className="font-mono text-[12px] capitalize text-text-3">
                  {theme}
                </span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Instant top progress indicator during dynamic route transitions */}
      {navigatingTo !== null && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-accent/20 overflow-hidden pointer-events-none"
        >
          <div className="h-full w-2/3 bg-accent animate-pulse" />
        </div>
      )}

      {/* Main Content: fills full available width with balanced editorial padding */}
      <main className="flex-1 min-w-0 sm:pl-16 lg:pl-[248px]">
        <div className="w-full p-5 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
          <ReminderWatcher
            initialEnabled={initialReminderEnabled}
            initialTime={initialReminderTime}
          />
          {children}
        </div>
      </main>
    </div>
  );
}
