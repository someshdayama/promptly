# Promptly

[![CI](https://github.com/someshdayama/promptly/actions/workflows/ci.yml/badge.svg)](https://github.com/someshdayama/promptly/actions/workflows/ci.yml)

**Turn old resumes, LinkedIn PDFs or rough notes into a clean, ATS-friendly resume you can edit line by line and download as a real PDF.**

**Live:** <https://resumebuilder-promptly.vercel.app>

## What it does

- **Any input:** paste text, upload a LinkedIn "Save to PDF" or an old resume PDF (text is read in the browser with pdf.js; 5 MB cap), and optionally add the job post to tailor the result.
- **AI draft without invented facts:** Google Gemini (`gemini-2.5-flash`) returns JSON against a schema in which only always-knowable fields are required, so the model never has to make up dates, emails or degrees. Output is cleaned on the server (for example, nothing appears in both Skills and Certifications).
- **The preview is the PDF:** the resume is built with `@react-pdf/renderer` (Inter embedded, selectable text) and drawn page by page with pdf.js, so what you see is exactly what "Download PDF" saves.
- **Layouts and page fit:** ATS, Minimalist and Modern templates; A4 or Letter; One page or Multi-page. One page searches for the largest text and spacing that still fits, and flows to a second page only if that would be unreadable.
- **Edit in place:** tap any line (or the page) to change it.
- **Resume check (no AI):** flags buzzwords with plainer alternatives, bullets with no concrete scope, passive openings, "Label: ..." prefixes, overlong bullets and a buzzword-heavy summary.
- **Private by design:** nothing is stored on a server. Notes, job post and the edited resume live in `localStorage` (`promptly.*.v2`); "Clear" removes them.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript (strict) |
| AI | Google Gemini via `@google/generative-ai`, server side only |
| PDF export | `@react-pdf/renderer`, client side |
| PDF import / preview | `pdfjs-dist`, lazy-loaded; worker copied to `public/` by a script |
| Styling | CSS modules, black and white UI (red only for errors) |
| Tests | Jest + React Testing Library (56 tests) |
| CI | GitHub Actions: typecheck, lint, test, build |
| Hosting | Vercel (deploys `main`) |

## Architecture

```
src/
├── app/
│   ├── page.tsx, layout.tsx   builder page and metadata
│   └── api/generate/          Gemini call: route.ts (limits, rate limit), prompt.ts
├── components/
│   ├── Builder.tsx, PdfPreview.tsx
│   ├── resume/                on-screen templates (ATS, Minimalist, Modern)
│   └── pdf/                   the same templates as react-pdf documents
├── hooks/useResumeEditor.ts   editing state
├── utils/                     page fit, resume check, storage, validation, PDF text, rate limit
├── data/exampleProfile.ts     fictional person for "Try an example"
└── types/resume.ts
```

The browser posts the notes and optional job post to `POST /api/generate`. The route caps input size, rate-limits per instance, calls Gemini with a JSON schema, then sanitises and cleans the result. Everything after that (editing, layout, fit, PDF) runs in the browser.

The on-screen templates and the PDF templates are kept in step on purpose, because the preview is the PDF.

## Run locally

Requires Node 20+ and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
npm ci
cp .env.example .env.local     # then put your key in .env.local
npm run dev                    # http://localhost:3000
```

```bash
npm test          # Jest
npx tsc --noEmit  # type check
npm run lint
npm run build
```

`GEMINI_API_KEY` is the only environment variable. Never commit it; `.env*` is git-ignored.

Vercel deploys `main` through its GitHub integration. Set `GEMINI_API_KEY` under Project → Environment Variables.
