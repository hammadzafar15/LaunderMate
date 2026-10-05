<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project workflow

- After completing and verifying changes in this project, deploy them to the linked Vercel production project with `npx vercel deploy --prod --yes`.
- The user has authorized deployment after every change. Do not ask for deployment confirmation again unless a new blocker requires user action.
- Verify deployment readiness and report the production URL. If deployment fails, report the failure and do not claim the changes are live.
