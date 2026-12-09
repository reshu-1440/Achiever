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
  MessageSquare,
  Moon,
  Settings,
  Sun,
} from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  initialTheme: "dark" | "light";
  initialLightMode: boolean;
}

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: CheckSquare, phase: 1 },
  { href: "/dsa", label: "DSA", icon: Code2, phase: 2 },
  { href: "/aiml", label: "AI / ML", icon: BookOpen, phase: 2 },
  { href: "/english", label: "English", icon: MessageSquare, phase: 2 },
  { href: "/projects", label: "Projects", icon: FolderGit2, phase: 3 },
  { href: "/internships", label: "Internships", icon: Briefcase, phase: 3 },
  { href: "/dashboard", label: "Progress", icon: LayoutDashboard, phase: 3 },
  { href: "/settings", label: "Settings", icon: Settings, phase: 4 },
];

export function AppShell({
  children,
  initialTheme,
  initialLightMode,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<"dark" | "light">(initialTheme);
  const [lightMode, setLightMode] = useState<boolean>(initialLightMode);
  const [toggling, setToggling] = useState(false);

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
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#0b101d] px-3 py-5 z-30">
        <div className="flex items-center justify-between px-2 mb-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              A
            </div>
            <div>
              <div className="font-semibold text-sm tracking-tight">Achiever</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                6-Month Prep OS
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.phase > 1 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400">
                    P{item.phase}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <button
            type="button"
            onClick={toggleExamMode}
            disabled={toggling}
            className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium border transition-colors ${
              lightMode
                ? "border-amber-500/50 bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60"
            }`}
            title="Cuts daily plan to ~2 hours for college exams or heavy days"
          >
            <span className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Exam / Light Mode
            </span>
            <span className="font-semibold">{lightMode ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          >
            <span className="flex items-center gap-2">
              {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              Theme
            </span>
            <span className="capitalize">{theme}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b101d]/90 backdrop-blur">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
            A
          </div>
          <span className="font-semibold text-sm">Achiever</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleExamMode}
            disabled={toggling}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium border ${
              lightMode
                ? "border-amber-500/50 bg-amber-50 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            {lightMode ? "Exam ON" : "Exam"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-60 pb-20 md:pb-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0b101d]/95 backdrop-blur grid grid-cols-5">
        {NAV_ITEMS.slice(0, 4)
          .concat(NAV_ITEMS[6])
          .map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-2 text-[11px] font-medium ${
                  active
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Icon className="h-4 w-4 mb-0.5" />
                {item.label}
              </Link>
            );
          })}
      </nav>
    </div>
  );
}
