// Builds the downloadable PDFs in public/downloads from the JSON in /data.
//   notes/<subject>.pdf   revision notes plus practice questions with answers
//   papers/<exam>.pdf     printable sample paper with answer key and explanations
//   guides/<exam>.pdf     exam guide: pattern, syllabus, eligibility, tips and free links
// Run with `npm run downloads` after changing data. Needs Playwright's Chromium.
// Pass slugs to rebuild only some files: `npm run downloads -- ssc-cgl english`.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public", "downloads");
const fontDir = path.join(root, "scripts", "fonts");
const only = new Set(process.argv.slice(2));

const readDir = (dir) =>
  fs
    .readdirSync(path.join(root, "data", dir))
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(root, "data", dir, f), "utf8")));

const siteSrc = fs.readFileSync(path.join(root, "src", "lib", "site.ts"), "utf8");
const siteName = siteSrc.match(/name:\s*"([^"]+)"/)?.[1] ?? "Study";
const categories = JSON.parse(fs.readFileSync(path.join(root, "data", "categories.json"), "utf8"));
const exams = readDir("exams").sort((a, b) => a.name.localeCompare(b.name));
const subjects = readDir("subjects").sort((a, b) => a.name.localeCompare(b.name));
const subjectBy = new Map(subjects.map((s) => [s.slug, s]));
const catName = (slug) => categories.find((c) => c.slug === slug)?.name ?? "";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const font = (f) => pathToFileURL(path.join(fontDir, f)).href;
const letter = (i) => "ABCD"[i];

const css = `
@font-face { font-family: "Outfit"; src: url("${font("outfit-latin-700-normal.woff2")}"); font-weight: 700; }
@font-face { font-family: "Outfit"; src: url("${font("outfit-latin-800-normal.woff2")}"); font-weight: 800; }
@font-face { font-family: "DM Sans"; src: url("${font("dm-sans-latin-400-normal.woff2")}"); font-weight: 400; }
@font-face { font-family: "DM Sans"; src: url("${font("dm-sans-latin-700-normal.woff2")}"); font-weight: 700; }
@font-face { font-family: "DM Sans Ext"; src: url("${font("dm-sans-latin-ext-400-normal.woff2")}"); font-weight: 400; }
@font-face { font-family: "DM Sans Ext"; src: url("${font("dm-sans-latin-ext-700-normal.woff2")}"); font-weight: 700; }
@font-face { font-family: "Noto Sans Devanagari"; src: url("${font("noto-sans-devanagari-devanagari-400-normal.woff2")}"); font-weight: 400; }
@font-face { font-family: "Noto Sans Devanagari"; src: url("${font("noto-sans-devanagari-devanagari-700-normal.woff2")}"); font-weight: 700; }
* { box-sizing: border-box; }
html { font: 10.5pt/1.5 "DM Sans", "DM Sans Ext", "Noto Sans Devanagari", sans-serif; color: #2b2620; }
body { margin: 0; }
h1, h2, h3, .label { font-family: "Outfit", "Noto Sans Devanagari", sans-serif; }
h1 { font-size: 26pt; line-height: 1.1; margin: 0; font-weight: 800; }
h2 { font-size: 14pt; margin: 22pt 0 8pt; padding-bottom: 4pt; border-bottom: 1.5pt solid #14664f; color: #14664f; break-after: avoid; }
h3 { font-size: 11.5pt; margin: 12pt 0 4pt; break-after: avoid; }
p { margin: 0 0 6pt; }
ul, ol { margin: 0 0 6pt; padding-left: 16pt; }
li { margin-bottom: 3pt; }
a { color: #14664f; text-decoration: none; word-break: break-word; }
.cover { background: #f3ecd9; border: 1pt solid #e2d8bf; border-radius: 10pt; padding: 18pt 20pt; margin-bottom: 6pt; }
.label { font-size: 8pt; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #14664f; margin-bottom: 6pt; }
.sub { font-size: 11pt; color: #5c5346; margin-top: 6pt; }
.facts { display: grid; grid-template-columns: 1fr 1fr; gap: 6pt 14pt; margin-top: 12pt; font-size: 9.5pt; }
.facts b { display: block; font-size: 7.5pt; letter-spacing: .06em; text-transform: uppercase; color: #5c5346; }
.box { border: 1pt solid #e2d8bf; border-radius: 8pt; padding: 10pt 12pt; margin-bottom: 8pt; break-inside: avoid; }
.topic { break-inside: avoid; }
table { width: 100%; border-collapse: collapse; font-size: 9pt; margin-bottom: 8pt; }
th, td { border: .75pt solid #d9cfb8; padding: 5pt 6pt; text-align: left; vertical-align: top; }
th { background: #f3ecd9; font-family: "Outfit", sans-serif; font-size: 8pt; text-transform: uppercase; letter-spacing: .05em; }
.q { break-inside: avoid; margin-bottom: 10pt; }
.q p { margin-bottom: 3pt; font-weight: 700; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: 2pt 14pt; padding-left: 16pt; }
.ans { break-inside: avoid; margin-bottom: 7pt; font-size: 9.5pt; }
.ans b { color: #14664f; }
.key { display: grid; grid-template-columns: repeat(10, 1fr); gap: 3pt; font-size: 9pt; margin-bottom: 10pt; }
.key span { border: .75pt solid #d9cfb8; border-radius: 4pt; padding: 2pt 4pt; text-align: center; }
.small { font-size: 8.5pt; color: #5c5346; }
.res { margin-bottom: 5pt; break-inside: avoid; }
.res .small { display: block; }
.page-break { break-before: page; }
`;

const page = (title, body) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}</style></head><body>${body}
<p class="small" style="margin-top:18pt;border-top:.75pt solid #d9cfb8;padding-top:6pt">
Made by ${esc(siteName)} for free use by students. Share it freely. Exam rules change every year, so confirm dates,
eligibility and pattern in the official notification before you rely on them.</p></body></html>`;

const resources = (list) =>
  list
    .map(
      (r) =>
        `<div class="res"><a href="${esc(r.url)}">${esc(r.title)}</a> <span class="small">(${esc(r.source)})</span>` +
        `<span class="small">${esc(r.url)}${r.note ? " · " + esc(r.note) : ""}</span></div>`,
    )
    .join("");

function questionsHtml(questions, start = 1) {
  return questions
    .map(
      (q, i) =>
        `<div class="q"><p>${start + i}. ${esc(q.q)}</p><div class="opts">${q.options
          .map((o, j) => `<span>(${letter(j)}) ${esc(o)}</span>`)
          .join("")}</div></div>`,
    )
    .join("");
}

function answersHtml(questions, start = 1) {
  return questions
    .map(
      (q, i) =>
        `<div class="ans"><b>${start + i}. (${letter(q.answer)}) ${esc(q.options[q.answer])}</b><br>${esc(q.explanation)}</div>`,
    )
    .join("");
}

function notesDoc(s) {
  const used = exams.filter((e) => e.subjects.includes(s.slug)).map((e) => e.name);
  let body = `<div class="cover"><div class="label">Revision notes</div><h1>${esc(s.name)}</h1>
<p class="sub">${esc(s.description)}</p>
<div class="facts"><div><b>Topics</b>${s.topics.length}</div><div><b>Practice questions</b>${s.questions.length}</div></div></div>`;
  if (used.length) body += `<p class="small">Useful for: ${esc(used.slice(0, 30).join(", "))}${used.length > 30 ? " and more" : ""}.</p>`;
  body += `<h2>Notes</h2>`;
  s.topics.forEach((t, i) => {
    body += `<div class="topic"><h3>${i + 1}. ${esc(t.name)}</h3><ul>${t.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`;
  });
  if (s.questions.length) {
    body += `<h2 class="page-break">Practice questions</h2>${questionsHtml(s.questions)}`;
    body += `<h2 class="page-break">Answers and explanations</h2>${answersHtml(s.questions)}`;
  }
  if (s.resources.length) body += `<h2>Free material to go further</h2>${resources(s.resources)}`;
  return page(`${s.name} notes`, body);
}

function paperSections(e) {
  return e.subjects.map((slug) => subjectBy.get(slug)).filter((s) => s && s.questions.length);
}

function paperDoc(e) {
  const sections = paperSections(e);
  const total = sections.reduce((n, s) => n + s.questions.length, 0);
  const minutes = Math.round((total * 45) / 60);
  let body = `<div class="cover"><div class="label">Sample paper · ${esc(catName(e.category))}</div><h1>${esc(e.name)}</h1>
<p class="sub">Practice paper built from this site's question bank. It is not an official or previous-year paper.</p>
<div class="facts"><div><b>Questions</b>${total}</div><div><b>Suggested time</b>${minutes} minutes</div>
<div><b>Marking</b>+1 for a correct answer, −0.25 for a wrong one</div><div><b>Sections</b>${sections.length}</div></div></div>
<div class="box"><b>How to use it.</b> Sit the paper in one go with a timer. Mark answers on paper, then check them
against the key at the end and read the explanation for every question you got wrong or guessed.
The real ${esc(e.name)} paper has its own number of questions, sections and marking; see the exam guide or the official notification.</div>`;
  let n = 1;
  for (const s of sections) {
    body += `<h2>Section: ${esc(s.name)} <span class="small">(${s.questions.length} questions)</span></h2>${questionsHtml(s.questions, n)}`;
    n += s.questions.length;
  }
  body += `<h2 class="page-break">Answer key</h2><div class="key">`;
  n = 1;
  for (const s of sections) for (const q of s.questions) body += `<span>${n++}. ${letter(q.answer)}</span>`;
  body += `</div><h2>Explanations</h2>`;
  n = 1;
  for (const s of sections) {
    body += `<h3>${esc(s.name)}</h3>${answersHtml(s.questions, n)}`;
    n += s.questions.length;
  }
  return page(`${e.name} sample paper`, body);
}

function guideDoc(e) {
  const fact = (k, v) => (v ? `<div><b>${k}</b>${esc(v)}</div>` : "");
  let body = `<div class="cover"><div class="label">Exam guide · ${esc(catName(e.category))}</div><h1>${esc(e.name)}</h1>
<p class="sub">${esc(e.fullName)}</p>
<div class="facts">${fact("Conducted by", e.conductingBody)}${fact("Official site", e.officialSite)}${fact("How often", e.frequency)}${fact("Mode", e.mode)}</div></div>
<p class="small">Facts last checked: ${esc(e.lastVerified)}.</p>
<h2>Overview</h2><p>${esc(e.overview)}</p>
<h2>Eligibility</h2><p><b>Education.</b> ${esc(e.eligibility.education)}</p><p><b>Age.</b> ${esc(e.eligibility.age)}</p>${
    e.eligibility.other ? `<p><b>Other.</b> ${esc(e.eligibility.other)}</p>` : ""
  }
<h2>Selection stages</h2><ol>${e.stages.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`;
  if (e.pattern.length) {
    body += `<h2>Exam pattern</h2><table><thead><tr><th>Paper</th><th>Sections</th><th>Questions</th><th>Marks</th><th>Time</th><th>Negative marking</th></tr></thead><tbody>${e.pattern
      .map(
        (p) =>
          `<tr><td><b>${esc(p.name)}</b></td><td>${esc(p.sections)}</td><td>${esc(p.questions ?? "–")}</td><td>${esc(p.marks ?? "–")}</td><td>${esc(p.duration ?? "–")}</td><td>${esc(p.negativeMarking ?? "–")}</td></tr>`,
      )
      .join("")}</tbody></table>`;
  }
  if (e.syllabus.length) {
    body += `<h2>Syllabus checklist</h2>`;
    for (const b of e.syllabus)
      body += `<div class="topic"><h3>${esc(b.section)}</h3><ul>${b.topics.map((t) => `<li>☐ ${esc(t)}</li>`).join("")}</ul></div>`;
  }
  if (e.tips.length) body += `<h2>Preparation tips</h2><ol>${e.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`;
  const papers = [...(e.samplePapers ?? []), ...e.resources.filter((r) => r.type === "previous-papers" || r.type === "mock-test")];
  const seen = new Set();
  const uniq = papers.filter((r) => !seen.has(r.url) && seen.add(r.url));
  if (uniq.length) body += `<h2>Official and previous-year papers</h2>${resources(uniq)}`;
  const rest = e.resources.filter((r) => !seen.has(r.url));
  if (rest.length) body += `<h2>Free study material</h2>${resources(rest)}`;
  if (e.channels.length)
    body += `<h2>YouTube channels</h2>${e.channels
      .map((c) => `<div class="res"><a href="${esc(c.url)}">${esc(c.name)}</a> <span class="small">(${esc(c.language)})</span><span class="small">${esc(c.why)}</span></div>`)
      .join("")}`;
  const lists = [...e.playlists];
  for (const slug of e.subjects) for (const p of subjectBy.get(slug)?.playlists.slice(0, 2) ?? []) lists.push({ ...p, subject: slug });
  const seenList = new Set();
  const playlists = lists.filter((p) => !seenList.has(p.playlistId) && seenList.add(p.playlistId));
  if (playlists.length)
    body += `<h2>Video playlists</h2>${playlists
      .map((p) => {
        const url = `https://www.youtube.com/playlist?list=${p.playlistId}`;
        const sub = p.subject ? subjectBy.get(p.subject)?.name ?? p.subject : "";
        return `<div class="res"><a href="${url}">${esc(p.title)}</a> <span class="small">(${esc(p.channel)}, ${esc(p.language)}${sub ? ", " + esc(sub) : ""})</span><span class="small">${url}</span></div>`;
      })
      .join("")}`;
  if (e.studentPicks)
    body += `<h2>Teachers and channels students recommend</h2><p class="small">From student answers on Quora, read on ${esc(e.studentPicks.checked)}. Search the name on YouTube and check the channel is still active.</p>${e.studentPicks.groups
      .map((g) => `<p><b>${esc(g.subject)}:</b> ${esc(g.names.join("; "))}</p>`)
      .join("")}`;
  if (e.communities.length)
    body += `<h2>Communities</h2>${e.communities.map((c) => `<div class="res"><a href="${esc(c.url)}">${esc(c.name)}</a> <span class="small">(${esc(c.platform)})</span></div>`).join("")}`;
  return page(`${e.name} exam guide`, body);
}

const jobs = [];
for (const s of subjects) if (s.topics.length) jobs.push({ kind: "notes", slug: s.slug, html: () => notesDoc(s), footer: `${s.name} notes` });
for (const e of exams) {
  jobs.push({ kind: "guides", slug: e.slug, html: () => guideDoc(e), footer: `${e.name} exam guide` });
  if (paperSections(e).length) jobs.push({ kind: "papers", slug: e.slug, html: () => paperDoc(e), footer: `${e.name} sample paper` });
}

// Remove PDFs whose exam or subject no longer exists.
const wanted = new Set(jobs.map((j) => `${j.kind}/${j.slug}.pdf`));
for (const kind of ["notes", "papers", "guides"]) {
  fs.mkdirSync(path.join(out, kind), { recursive: true });
  for (const f of fs.readdirSync(path.join(out, kind))) if (!wanted.has(`${kind}/${f}`)) fs.rmSync(path.join(out, kind, f));
}

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const browser = await chromium.launch();
const tab = await browser.newPage();
const tmp = path.join(out, ".page.html");
let made = 0;
for (const j of jobs) {
  if (only.size && !only.has(j.slug)) continue;
  // Load from a file so the local font files are allowed.
  fs.writeFileSync(tmp, j.html());
  await tab.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
  await tab.evaluate(() => document.fonts.ready);
  await tab.pdf({
    path: path.join(out, j.kind, `${j.slug}.pdf`),
    format: "A4",
    printBackground: true,
    tagged: false,
    margin: { top: "16mm", bottom: "18mm", left: "15mm", right: "15mm" },
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: `<div style="width:100%;font:7pt sans-serif;color:#777;padding:0 15mm;display:flex;justify-content:space-between"><span>${esc(siteName)} · ${esc(j.footer)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
  });
  made++;
}
fs.rmSync(tmp, { force: true });
await browser.close();
console.log(`${made} PDFs written to public/downloads (${jobs.length} in total).`);
