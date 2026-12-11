"use client";

import React, { useState } from "react";
import { BookOpen, Check, ChevronDown, ChevronUp, Copy } from "lucide-react";

const HANDBOOK_MARKDOWN = `# Achiever — Complete Personal User Guide & 6-Month Playbook

Goal: Land an SWE / ML / Data / Startup internship within 6 months (Dec 2026 – May 2027)
Daily Budget: 4–5 hrs/day Mon–Fri + Full Weekends Free (~90–105 min/day during College Exams)

## 1. Quick Daily Workflow (Every Single Day)
1. Open Today (/) at your fixed reminder time (e.g., 6:00 PM). Study days roll over at 5:00 AM IST, so late-night sessions past 12:00 AM stay on the same day.
2. Start the timer on Block 01 · DSA (C++) (runs in the background even when you switch tabs to LeetCode) and work block-by-block. Use the 25m sprint to push without hints for 25 min, or toggle it to the full block timer.
3. For each DSA problem: spend 25–35 min max. If stuck, read a hint, finish coding it, mark Solved / Needed hint / Couldn't solve, and write a 2-line pattern note. Spaced repetition auto-schedules revisits at 1, 3, 7, and 21 days.
4. For 02 · AI / ML (Python): click Copy study prompt (or Preview) to learn with an LLM first, then write real Python code.
5. For 04 · English & Communication (Non-negotiable daily):
   - 10 min: Read a technical doc or blog aloud clearly.
   - 5 min: Run the mandatory 2-minute speaking countdown & review.
   - 10 min: Add 5 new words with your own sentences (/english#vocab).
   - 5 min: Log 3 grammar/speaking mistakes + corrections (/english#mistakes).
6. Finish Block 05 · Revision (due spaced-repetition DSA revisits).
7. Click Mark Day Complete -> submit 1–5 difficulty rating + 1-line reflection note. Two 5s in a row lighten tomorrow automatically; 1–2 ratings add a bonus problem. Use Extra Learning if you finish early.

## 2. Weekday vs. Weekend vs. Exam Routine
- Mon–Fri (~4.5 hrs): DSA (90m) + AI/ML (90m: 45m Learn / 45m Code) + Projects & Career (45m) + English (30m) + Revision (15m).
- Saturday (Full-Day Free, ~5.5–6 hrs, Evening Free): 90m LeetCode Contest + 1 upsolve + 45m DSA + 120m AI/ML Deep Lab + 120m Weekend Project Sprint Part 1 + 30m English + 20m Revision.
- Sunday (Full-Day Free, ~4.5 hrs, Evening Rest): 60m DSA Mistake Consolidation + 60m CS Core (SQL/OS/DBMS/OOP/CN) + 45m Weekend Project Sprint Part 2 + 30m Internship Sweep & Weekly Review + 30m English Mock Pitch (confidence 1–5) + 30m Revision & JSON Backup.
- Exam / Light Mode (~90–105 min): Add exam ranges in Settings (auto-activates) or toggle Exam Mode in the sidebar -> 1 DSA (45m) + 1 AI/ML concept (30m) + 2-min speaking & 10-min read aloud (15m) + 1 revision (10–15m). Projects paused; Exam Streak Freeze protects your streak.
- Missed a day? Open Today (/) the next day — Gentle catch-up carries forward at most 2 high-priority tasks so backlog never piles up.

## 3. Page-by-Page Map
- Today (/): Daily blocks, timers, checkboxes, Extra Learning, Prev/Today/Next switcher, Mark Day Complete, ? shortcut modal.
- DSA (/dsa): Due revisit queue, problem bank (36 seeded), Log Problem modal, C++ Templates, Search/Due filters, 3 analytics charts.
- AI / ML (/aiml): 6-month syllabus checklist with Copy study prompt, Preview, notes, status toggles, and Add Topic.
- English (/english): Speaking Topic Bank + 2-min timer, Self-Intro Script editor, Weekly Confidence (1–5), Daily Vocabulary, Mistakes list.
- Projects (/projects): 3 pre-seeded portfolio cards (Kaggle ML, Full-Stack App, LLM/RAG) with stack, links, Resume Bullets, Copy bullets.
- Internships (/internships): 6-column Kanban (Wishlist -> Rejected), Weekly Target (5/wk from Month 3), follow-up badges, Cold-DM Templates.
- Progress (/dashboard): Streak, weekly %, hours/area, DSA counts, English trend, 6-Month Roadmap, Profile Checklist, Sunday Weekly Review.
- Settings (/settings): Start date, plan days, weekly target, Theme, Full-Day Weekends, Exam Dates, Reminders, Gemini API key, JSON Export/Import.

## 4. 6-Month Roadmap (Dec 2026 – May 2027)
- Month 1 (Dec–Jan): Arrays, Strings, Hashing, Two Pointers, Sliding Window | Python, NumPy, Pandas, Matplotlib, Regressions | GitHub, LinkedIn, Resume v1.
- Month 2 (Jan–Feb): Linked List, Stack, Queue, Binary Search, Recursion | scikit-learn, Trees/RF, CV, Metrics, SQL | Ship Project 1 (Kaggle ML).
- Month 3 (Feb–Mar — APPLYING STARTS): Trees, Heaps, BFS/DFS | PyTorch, Neural Nets, CNN | Ship Project 2 (Full-Stack) + apply 5/wk.
- Month 4 (Mar–Apr): Graphs, Greedy, Intro DP | NLP, Hugging Face, Transformers | Mock interviews, Resume v2 polish.
- Month 5 (Apr–May): DP + Mixed Mediums | Ship Project 3 (LLM/RAG + FastAPI/Docker) + CS Core (OS, DBMS, OOP, CN) | Heavy applications.
- Month 6 (May–Jun): Company-wise DSA + ML/CS theory revision | OAs, interviews, follow-ups.

## 5. Backups & Local / Vercel Setup
- Export JSON Backup every Sunday from Settings -> Export Data as JSON.
- Run locally on Windows: ensure .env uses DATABASE_URL="file:./dev.db", first-time run setup.bat, daily run start.bat.
- Deploy updates to Vercel: git add <files> && git commit -m "..." && git push origin main (never commit .env or prisma/*.db).`;

const GUIDE_SECTIONS = [
  {
    title: "1. Daily Workflow (Follow Every Day)",
    items: [
      "Open Today (/) at your reminder time and start the timer on Block 01 · DSA (C++). Timers keep ticking in the background when you switch tabs to LeetCode.",
      "Study day updates at 5:00 AM IST (not midnight), so late-night sessions after 12:00 AM still count toward the current day.",
      "DSA rule: 25–35 min max per problem. Mark Solved / Needed hint / Couldn't solve and write a 2-line pattern note so spaced repetition schedules 1, 3, 7, 21 day revisits.",
      "AI / ML: Click Copy study prompt (or Preview) to learn the concept actively with an LLM, then spend half the block coding in Python.",
      "English (non-negotiable daily): 10m read aloud + mandatory 2-min speaking countdown + 5 new words (/english#vocab) + 3 mistakes (/english#mistakes).",
      "Close with Mark Day Complete: rate 1–5 + 1-line reflection (two 5s lighten tomorrow; 1–2 adds a bonus problem). Use Extra Learning if you finish early.",
    ],
  },
  {
    title: "2. Weekday, Weekend, Exam & Missed-Day Rules",
    items: [
      "Mon–Fri (~4.5 hrs): DSA 90m · AI/ML 90m (45m Learn / 45m Code) · Projects & Career 45m · English 30m · Revision 15m.",
      "Saturday (~5.5–6 hrs, evening free): 90m LeetCode Contest + 1 upsolve + 45m DSA · 120m AI/ML Deep Lab · 120m Weekend Project Part 1 · 30m English · 20m Revision.",
      "Sunday (~4.5 hrs, evening off): 60m DSA Consolidation · 60m CS Core (SQL/OS/DBMS/OOP/CN) · 45m Weekend Project Part 2 · 30m Internship Sweep & Weekly Review · 30m English Mock Pitch · 30m Recap & JSON Backup.",
      "College Exams (~90–105 min): Add dates above or toggle Exam Mode -> 1 DSA (45m), 1 AI/ML (30m), 2-min speech + 10m read aloud (15m), 1 revision. Exam Streak Freeze keeps your streak safe.",
      "Missed a day? Gentle catch-up carries forward max 2 high-priority tasks so backlog never piles up.",
    ],
  },
  {
    title: "3. What Each Page Does",
    items: [
      "Today (/): Daily execution blocks, Pomodoro timers, Extra Learning, Prev/Today/Next preview switcher, ? keyboard shortcuts.",
      "DSA (/dsa): Spaced-repetition Due Queue, 36+ problem bank, Log Problem modal, C++ Templates, Search/Due filters, and 3 charts.",
      "AI / ML (/aiml): 6-month syllabus with Copy study prompt, Preview, notes, status toggles, and Add Topic.",
      "English (/english): Speaking Topic Bank + 2-min timer, Self-Intro Script editor, Weekly Confidence (1–5), Vocabulary, and Mistakes log.",
      "Projects (/projects): 3 core portfolio projects (Kaggle ML, Full-Stack React/Node, LLM/RAG) with Resume Bullets & Copy bullets.",
      "Internships (/internships): 6-stage Kanban, 5/week target (starts Month 3), follow-up reminders, and Cold-DM / Referral templates.",
      "Progress (/dashboard): Streak, weekly completion %, hours/area, 6-Month Roadmap timeline, Profile Checklist, and Sunday Weekly Review.",
    ],
  },
  {
    title: "4. 6-Month Roadmap Milestones (Dec 2026 – May 2027)",
    items: [
      "Month 1 (Dec–Jan): Finish Arrays + Strings, Hashing, Two Pointers, Sliding Window | Python, NumPy, Pandas, Matplotlib, Regressions | GitHub, LinkedIn, Resume v1.",
      "Month 2 (Jan–Feb): Linked List, Stack, Queue, Binary Search, Recursion | scikit-learn, Trees/RF, CV, Metrics, SQL | Ship Project 1 (Kaggle ML).",
      "Month 3 (Feb–Mar · APPLYING STARTS): Trees, Heaps, BFS/DFS | PyTorch, Neural Nets, CNN | Ship Project 2 (Full-Stack) + apply 5/week.",
      "Month 4 (Mar–Apr): Graphs, Greedy, Intro DP | NLP, Hugging Face, Transformers | Mock interviews & Resume v2 polish.",
      "Month 5 (Apr–May): DP & Mixed Mediums | Ship Project 3 (LLM/RAG + FastAPI/Docker) + OS/DBMS/OOP/CN | Heavy applications.",
      "Month 6 (May–Jun): Company-wise DSA + ML & CS theory revision | Active OAs, interviews, and follow-ups.",
    ],
  },
  {
    title: "5. Backups, Local Windows Run & Vercel Deploy",
    items: [
      "Weekly backup: Every Sunday click Export Data as JSON above and keep a copy in Drive. Restore anytime via Import Backup JSON.",
      "Local SQLite mode (Windows): Set DATABASE_URL=\"file:./dev.db\" in .env; run setup.bat once, then start.bat daily.",
      "Cloud deploy: Pushing commits to GitHub main auto-deploys to Vercel (keep prisma/schema.prisma & schema.postgres.prisma in sync; never commit .env or prisma/*.db).",
    ],
  },
];

export function SettingsGuideSection() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(HANDBOOK_MARKDOWN);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  return (
    <section className="rounded-[8px] border border-border bg-surface p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-accent" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-text">
              Platform Handbook &amp; 6-Month Playbook
            </h2>
          </div>
          <p className="text-xs text-text-2">
            Built-in quick reference for daily workflow, weekend/exam rules, page guide, and roadmap milestones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-surface-2 hover:bg-border px-3 py-1.5 text-xs font-medium text-text transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent" />
                Copied Markdown
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Handbook
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-accent text-white dark:text-[#141413] px-3 py-1.5 text-xs font-medium hover:opacity-90 transition-opacity"
          >
            {open ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Hide Guide
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Read Guide
              </>
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-border">
          {GUIDE_SECTIONS.map((sec) => (
            <div
              key={sec.title}
              className="rounded-[6px] border border-border bg-surface-2/60 p-4 space-y-2.5"
            >
              <h3 className="text-sm font-semibold text-text">{sec.title}</h3>
              <ul className="space-y-1.5 text-xs leading-relaxed text-text-2 list-disc pl-4">
                {sec.items.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
