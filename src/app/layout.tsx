import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { getOrCreateSettings } from "@/lib/planner/service";
import { AppShell } from "@/components/layout/AppShell";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-newsreader",
  display: "swap",
});

const geistSans = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Achiever — Daily Learning & Internship Prep",
  description:
    "Personal 6-month daily execution system for DSA, AI/ML, Full-Stack Projects, English, and Internship Prep.",
  manifest: "/manifest.json",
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
  let theme = "dark";
  let lightMode = false;
  let reminderEnabled = false;
  let reminderTime = "18:00";

  try {
    const settings = await getOrCreateSettings();
    theme = settings.theme;
    lightMode = settings.lightMode;
    reminderEnabled = settings.reminderEnabled;
    reminderTime = settings.reminderTime;
  } catch {
    // Fallback cleanly if DB is temporarily unavailable (e.g. /unlock before setup)
  }

  const isDark = theme !== "light";
  const passcodeEnabled = Boolean(process.env.APP_PASSCODE?.trim());

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${geistSans.variable} ${geistMono.variable} antialiased ${isDark ? "dark" : ""}`}
    >
      <body className="min-h-screen bg-bg text-text font-sans">
        <AppShell
          initialTheme={isDark ? "dark" : "light"}
          initialLightMode={lightMode}
          initialReminderEnabled={reminderEnabled}
          initialReminderTime={reminderTime}
          passcodeEnabled={passcodeEnabled}
        >
          {children}
        </AppShell>
      </body>
    </html>
  );
}
