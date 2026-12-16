# Ramanujan

A free study index for India's competitive exams. For each exam it shows the pattern, syllabus,
subject-wise YouTube playlists, revision notes, official papers and practice questions.

It is a static site (Next.js static export). There is no server, database or sign-up.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run validate   # check every data file
npm run build      # writes the static site to ./out
```

Host the `out` folder on any static host (Cloudflare Pages, Netlify, GitHub Pages, S3).

## Where the content lives

All content is JSON in `data/`. The shapes are defined in `src/lib/types.ts`.

| Path | What it holds |
| --- | --- |
| `data/categories.json` | Exam categories and their colours |
| `data/exams/<slug>.json` | One exam: facts, pattern, syllabus, channels, playlists, resources, communities, tips |
| `data/subjects/<slug>.json` | One shared subject: notes, playlists, free material, question bank |

An exam lists the subjects it needs in `subjects`. Its page then pulls notes, extra playlists and
practice questions from those subject files, so shared subjects are written once.

To add an exam, add a file to `data/exams/` and run `npm run validate`. To add a category, add it to
`data/categories.json` and to `CategorySlug` in `src/lib/types.ts`.

## Content rules

- Link only to free, legal sources: the conducting body, NCERT, NIOS, NPTEL, SWAYAM and similar.
  Do not link to pirated books.
- A playlist's `playlistId` is the `list=` value from its YouTube URL.
- Set `lastVerified` when exam facts are re-checked against the official notification.

The site name and tagline are set in `src/lib/site.ts`.

## Downloads (PDF)

`npm run downloads` builds the PDFs in `public/downloads/` from the JSON in `data/`:
revision notes per subject, a printable sample paper with answers per exam, and an exam guide per exam.
Run it after changing data and commit the result. It needs Playwright's Chromium; fonts are in `scripts/fonts/` (SIL Open Font License).
