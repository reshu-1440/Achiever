<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Feature Development & Git Workflow Rules

For every feature or phase implemented in this repository, follow this order:

1. **Implement:** Write clean, well-commented code following the project's conventions and editorial UI tokens.
2. **Test & Verify:** Before finalizing or committing, run unit tests (`npm test`), linter (`npm run lint`), production build (`npm run build`), and verify changed pages/APIs against the local SQLite database.
3. **Feature-by-Feature Commits:** At the end of each task or phase, commit changes **feature by feature** (not all in one single commit) using clear, conventional commit messages that describe each implemented feature (e.g., `feat(projects): ...`, `feat(internships): ...`, `test(...): ...`). Never commit `.env` or `prisma/*.db`.

