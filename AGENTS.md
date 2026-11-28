<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Repository Context — Portfolio Website

- **Owner**: Bhaavya Sura
- **Purpose**: Personal portfolio website built incrementally on Next.js 16.
- **Stack**:
  - Next.js 16 (`16.4.x`) App Router (`src/app/`) with `cacheComponents: true`, `partialPrefetching: true`, and Turbopack
  - React 19 + strict TypeScript (`@/ -> ./src/*`)
  - Tailwind CSS v4 via `@tailwindcss/turbopack`
  - ESLint (`eslint-config-next/core-web-vitals` & `typescript`)

### Project Structure

- `src/app/layout.tsx`: Root layout, `next/font/google` (`Inter`), and site metadata
- `src/app/globals.css`: Tailwind v4 entry point and global tokens/animations
- `src/app/page.tsx`: Main landing page (`/`)
- `src/components/`: Shared UI components (e.g., `AvatarIllustration.tsx`)
- `public/`: Static assets

### Conventions

- Keep Server Components by default; add `"use client"` only when browser APIs, hooks, or event state are needed.
- Follow Next.js 16 typed props (such as `LayoutProps<"/">` / `PageProps<"/">`) and check `node_modules/next/dist/docs/` before using framework APIs.
- Maintain a dark plum canvas (`#0a0509`) with restrained rose/pink accents, and blend `public/avatar.png` seamlessly into the dark circular badge.
- Always keep the owner name as **Bhaavya Sura** across copy, metadata, and accessible labels.
- All content lives in `src/data/profile.ts`; set `email`, `linkedinUrl` and `resumeUrl` there to show those links.

### Commands

- `npm run dev` — start Next.js development server
- `npm run lint` — run ESLint checks
- `npm run build` — verify production TypeScript/Next.js build
