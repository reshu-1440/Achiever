"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  FolderGit2,
  Globe,
  Plus,
  Trash2,
  X,
} from "lucide-react";

export interface ProjectDTO {
  id: number;
  title: string;
  idea: string;
  stack: string;
  status: string;
  githubUrl: string | null;
  deployUrl: string | null;
  resumeBulletsJson: string;
  isSuggested: boolean;
}

function parseBullets(raw: string): string[] {
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function ProjectsTrackerClient({
  initialProjects,
}: {
  initialProjects: ProjectDTO[];
}) {
  const [projects, setProjects] = useState<ProjectDTO[]>(initialProjects);
  const [modalOpen, setModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New project form
  const [title, setTitle] = useState("");
  const [idea, setIdea] = useState("");
  const [stack, setStack] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [deployUrl, setDeployUrl] = useState("");
  const [saving, setSaving] = useState(false);

  async function patchProject(
    id: number,
    payload: {
      title?: string;
      idea?: string;
      stack?: string;
      status?: string;
      githubUrl?: string | null;
      deployUrl?: string | null;
      resumeBullets?: string[];
    }
  ) {
    setErrorMsg(null);
    const res = await fetch("/api/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setErrorMsg(err.error ?? "Failed to update project");
      return;
    }
    const { project } = (await res.json()) as { project: ProjectDTO };
    setProjects((prev) => prev.map((p) => (p.id === id ? project : p)));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          idea,
          stack,
          status: "IDEA",
          githubUrl: githubUrl.trim() || null,
          deployUrl: deployUrl.trim() || null,
          resumeBullets: [],
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setErrorMsg(err.error ?? "Failed to create project");
        return;
      }
      const { project } = (await res.json()) as { project: ProjectDTO };
      setProjects((prev) => [...prev, project]);
      setTitle("");
      setIdea("");
      setStack("");
      setGithubUrl("");
      setDeployUrl("");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/projects?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
    }
  }

  const completedCount = projects.filter((p) => p.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-serif text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.01em] font-medium text-text">
            Projects Tracker
          </h1>
          <p className="text-[14px] text-text-2 mt-1">
            Ship 3 portfolio-grade projects (ML, Full-Stack, LLM/RAG) with crisp resume bullets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs px-3 py-1.5 rounded-[6px] border border-border bg-surface text-text-2">
            {completedCount}/{projects.length} shipped
          </span>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-[6px] bg-accent text-white dark:text-[#141413] px-4 py-2 text-[14px] font-medium hover:opacity-90"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            New Project
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-[8px] border border-hard/40 bg-hard/10 px-4 py-2.5 text-sm text-hard">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {projects.map((proj) => (
          <ProjectCard
            key={proj.id}
            project={proj}
            onPatch={patchProject}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-[8px] border border-border bg-surface p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-medium text-text">Add Project</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-[6px] text-text-3 hover:bg-surface-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-text-2 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Resume Matcher API"
                  className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-2 mb-1">Idea / Problem *</label>
                <textarea
                  rows={3}
                  required
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder="What problem does it solve and what makes it stand out?"
                  className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-2 mb-1">Tech Stack *</label>
                <input
                  type="text"
                  required
                  value={stack}
                  onChange={(e) => setStack(e.target.value)}
                  placeholder="e.g. React, Node/Express, SQLite, Tailwind"
                  className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-text-2 mb-1">Live Deploy URL</label>
                  <input
                    type="url"
                    value={deployUrl}
                    onChange={(e) => setDeployUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-sm text-text"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] text-sm font-medium text-text-2 hover:bg-surface-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-[6px] bg-accent text-white dark:text-[#141413] text-sm font-medium"
                >
                  {saving ? "Saving..." : "Save Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  onPatch,
  onDelete,
}: {
  project: ProjectDTO;
  onPatch: (
    id: number,
    payload: {
      title?: string;
      idea?: string;
      stack?: string;
      status?: string;
      githubUrl?: string | null;
      deployUrl?: string | null;
      resumeBullets?: string[];
    }
  ) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [idea, setIdea] = useState(project.idea);
  const [stack, setStack] = useState(project.stack);
  const [githubUrl, setGithubUrl] = useState(project.githubUrl ?? "");
  const [deployUrl, setDeployUrl] = useState(project.deployUrl ?? "");
  const [newBullet, setNewBullet] = useState("");
  const [copiedBullets, setCopiedBullets] = useState(false);

  const bullets = parseBullets(project.resumeBulletsJson);

  async function handleAddBullet(e: React.FormEvent) {
    e.preventDefault();
    if (!newBullet.trim()) return;
    await onPatch(project.id, { resumeBullets: [...bullets, newBullet.trim()] });
    setNewBullet("");
  }

  async function handleRemoveBullet(idx: number) {
    await onPatch(project.id, {
      resumeBullets: bullets.filter((_, i) => i !== idx),
    });
  }

  async function copyAllBullets() {
    if (bullets.length === 0) return;
    try {
      await navigator.clipboard.writeText(bullets.map((b) => `• ${b}`).join("\n"));
      setCopiedBullets(true);
      window.setTimeout(() => setCopiedBullets(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <article className="rounded-[8px] border border-border bg-surface p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-accent" strokeWidth={1.75} />
              <h2 className="font-serif text-lg font-medium text-text">{project.title}</h2>
              {project.isSuggested && (
                <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-[4px] bg-accent-soft text-accent">
                  Suggested
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDelete(project.id)}
            aria-label={`Delete ${project.title}`}
            className="p-1.5 rounded-[6px] text-text-3 hover:text-hard hover:bg-hard/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Status Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "IDEA", label: "Idea", active: "bg-text text-bg" },
              { key: "IN_PROGRESS", label: "In Progress", active: "bg-streak text-white" },
              { key: "COMPLETED", label: "Completed", active: "bg-accent text-white dark:text-[#141413]" },
            ] as const
          ).map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => onPatch(project.id, { status: s.key })}
              className={`px-2.5 py-1 rounded-[6px] text-xs font-medium border transition-colors ${
                project.status === s.key
                  ? `${s.active} border-transparent`
                  : "border-border text-text-2 hover:bg-surface-2"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Editable Idea & Stack */}
        <div className="space-y-2">
          <textarea
            rows={2}
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onBlur={() => {
              if (idea.trim() && idea !== project.idea) {
                void onPatch(project.id, { idea: idea.trim() });
              }
            }}
            className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-2 text-xs sm:text-sm text-text leading-relaxed resize-none"
          />
          <input
            type="text"
            value={stack}
            onChange={(e) => setStack(e.target.value)}
            onBlur={() => {
              if (stack.trim() && stack !== project.stack) {
                void onPatch(project.id, { stack: stack.trim() });
              }
            }}
            placeholder="Tech stack..."
            className="w-full rounded-[6px] border border-border bg-surface-2 px-3 py-1.5 text-xs font-mono text-text-2"
          />
        </div>

        {/* Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5">
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              onBlur={() => {
                if (githubUrl !== (project.githubUrl ?? "")) {
                  void onPatch(project.id, { githubUrl: githubUrl.trim() || null });
                }
              }}
              placeholder="GitHub repo URL..."
              className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text"
            />
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-[6px] border border-border text-accent hover:bg-surface-2"
                title="Open GitHub"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="url"
              value={deployUrl}
              onChange={(e) => setDeployUrl(e.target.value)}
              onBlur={() => {
                if (deployUrl !== (project.deployUrl ?? "")) {
                  void onPatch(project.id, { deployUrl: deployUrl.trim() || null });
                }
              }}
              placeholder="Live deploy URL..."
              className="w-full rounded-[6px] border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text"
            />
            {project.deployUrl && (
              <a
                href={project.deployUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-[6px] border border-border text-accent hover:bg-surface-2"
                title="Open Live Demo"
              >
                <Globe className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Resume Bullet Points */}
        <div className="pt-2 border-t border-border space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-2">
              Resume Bullet Points ({bullets.length})
            </span>
            {bullets.length > 0 && (
              <button
                type="button"
                onClick={copyAllBullets}
                className="inline-flex items-center gap-1 text-[11px] text-accent hover:underline"
              >
                {copiedBullets ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedBullets ? "Copied" : "Copy bullets"}
              </button>
            )}
          </div>

          <ul className="space-y-1.5">
            {bullets.map((b, idx) => (
              <li
                key={idx}
                className="flex items-start justify-between gap-2 rounded-[6px] bg-surface-2/80 px-2.5 py-1.5 text-xs text-text-2"
              >
                <span>• {b}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveBullet(idx)}
                  className="text-text-3 hover:text-hard shrink-0"
                  aria-label="Remove bullet"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={handleAddBullet} className="flex gap-2">
            <input
              type="text"
              value={newBullet}
              onChange={(e) => setNewBullet(e.target.value)}
              placeholder="Add resume bullet (Action + Tech + Impact)..."
              className="flex-1 rounded-[6px] border border-border bg-surface-2 px-2.5 py-1.5 text-xs text-text"
            />
            <button
              type="submit"
              className="rounded-[6px] border border-border bg-surface-2 hover:bg-border px-2.5 py-1.5 text-xs font-medium text-text"
            >
              Add
            </button>
          </form>
        </div>
      </div>
    </article>
  );
}
