import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getOrCreateSettings } from "@/lib/planner/service";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "Achiever — Daily Learning & Internship Prep",
  description:
    "Personal 6-month daily execution system for DSA, AI/ML, Full-Stack Projects, English, and Internship Prep.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

// Always render dynamically so theme & today's plan reflect live SQLite state
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getOrCreateSettings();
  const isDark = settings.theme !== "light";

  return (
    <html lang="en" className={`h-full antialiased ${isDark ? "dark" : ""}`}>
      <body className="min-h-full bg-slate-50 text-slate-900 dark:bg-[#070b14] dark:text-slate-100">
        <AppShell initialTheme={isDark ? "dark" : "light"} initialLightMode={settings.lightMode}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
