"use client";

import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Mail } from "lucide-react";
import { InternshipDTO } from "@/components/internships/InternshipsClient";

export function OutreachTemplates({
  applications,
}: {
  applications: InternshipDTO[];
}) {
  const [open, setOpen] = useState(false);
  const [company, setCompany] = useState("Acme AI");
  const [role, setRole] = useState("ML / Software Engineering Intern");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const templates = [
    {
      id: "cold-email",
      title: "Startup Cold Email / Founder Outreach",
      body: [
        `Subject: 3rd-year CSE (AI & ML) student — ${role} at ${company}`,
        ``,
        `Hi [Name],`,
        ``,
        `I’ve been following ${company}’s work on [specific product/feature] and would love to contribute as a ${role}.`,
        ``,
        `I’m a 3rd-year B.Tech CSE (AI & ML) student building with Python (scikit-learn, PyTorch, FastAPI), C++ (DSA), and React/Node. Recently I shipped [Project 1 / GitHub link] and [Project 2 / live demo].`,
        ``,
        `I’ve attached my 1-page resume. Even a 10-minute chat or a small take-home task to prove myself would mean a lot.`,
        ``,
        `Best regards,`,
        `[Your Name] | [GitHub] | [LinkedIn]`,
      ].join("\n"),
    },
    {
      id: "referral-dm",
      title: "LinkedIn Referral Request DM",
      body: [
        `Hi [Name], I noticed you work at ${company}. I’m a 3rd-year B.Tech CSE (AI & ML) student actively preparing for internships (C++, Python ML, React/Node) and just saw the ${role} opening.`,
        ``,
        `I’ve built [1-line project highlight + metric] and have my resume + GitHub ready. If my profile looks relevant, would you be open to referring me or sharing any advice on what ${company} values most?`,
        ``,
        `Job link: [paste link] | Resume: [paste link]`,
      ].join("\n"),
    },
    {
      id: "follow-up",
      title: "Polite 7-Day Follow-Up Nudge",
      body: [
        `Subject: Following up — ${role} application at ${company}`,
        ``,
        `Hi [Name],`,
        ``,
        `I applied for the ${role} position at ${company} on [Applied Date] and wanted to briefly follow up. Since applying, I also added [new project update / improvement] to my GitHub.`,
        ``,
        `Happy to share any extra details or complete an assessment whenever convenient. Thank you for your time!`,
      ].join("\n"),
    },
  ];

  async function copyTemplate(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures on non-HTTPS LAN
    }
  }

  return (
    <section className="rounded-[8px] border border-border bg-surface overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-surface-2/50 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <Mail className="h-4 w-4 text-accent shrink-0" strokeWidth={1.75} />
          <div>
            <div className="text-sm sm:text-base font-semibold text-text">
              Cold-DM, Referral &amp; Follow-up Templates
            </div>
            <div className="text-xs text-text-3">
              Auto-fill company &amp; role from your Kanban and copy ready-to-send outreach messages.
            </div>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-text-3 shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 text-text-3 shrink-0" />
        )}
      </button>

      {open && (
        <div className="border-t border-border p-5 space-y-4 bg-surface-2/30">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {applications.length > 0 && (
              <div>
                <label className="block text-[11px] font-medium text-text-2 mb-1">
                  Pick from Kanban
                </label>
                <select
                  onChange={(e) => {
                    const found = applications.find((a) => String(a.id) === e.target.value);
                    if (found) {
                      setCompany(found.company);
                      setRole(found.role);
                    }
                  }}
                  className="w-full rounded-[6px] border border-border bg-surface px-2.5 py-2 text-xs text-text"
                >
                  <option value="">-- Select role --</option>
                  {applications.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.company} — {a.role}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-[11px] font-medium text-text-2 mb-1">Company</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-[6px] border border-border bg-surface px-3 py-2 text-xs text-text"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-2 mb-1">Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-[6px] border border-border bg-surface px-3 py-2 text-xs text-text"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {templates.map((tpl) => {
              const isCopied = copiedId === tpl.id;
              return (
                <div
                  key={tpl.id}
                  className="rounded-[6px] border border-border bg-surface p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-text">{tpl.title}</span>
                      <button
                        type="button"
                        onClick={() => void copyTemplate(tpl.id, tpl.body)}
                        className="inline-flex items-center gap-1 rounded-[4px] border border-border bg-surface-2 px-2 py-1 text-[11px] text-accent hover:border-border-strong"
                      >
                        {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {isCopied ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <pre className="text-[11px] text-text-2 whitespace-pre-wrap font-sans leading-relaxed select-all">
                      {tpl.body}
                    </pre>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
