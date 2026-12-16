// Checks every data file against the shape the site expects. Run: npm run validate
import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "data");
const errors = [];
const warn = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const isUrl = (v) => isStr(v) && /^https:\/\/[^\s]+$/.test(v);
const LANGS = ["Hindi", "English", "Hinglish", "Bilingual", "Odia", "Telugu", "Tamil", "Malayalam", "Marathi", "Assamese", "Bengali", "Bodo", "Dogri", "Gujarati", "Kannada", "Kashmiri", "Konkani", "Maithili", "Manipuri", "Nepali", "Punjabi", "Sanskrit", "Santali", "Sindhi", "Urdu"];
const RTYPES = ["official", "syllabus", "previous-papers", "book", "pdf", "notes", "course", "mock-test", "website"];
const PLATFORMS = ["Reddit", "Telegram", "Quora", "Forum", "Discord"];

const read = (dir) =>
  fs.existsSync(path.join(root, dir))
    ? fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(".json")).map((f) => {
        try {
          return [`${dir}/${f}`, JSON.parse(fs.readFileSync(path.join(root, dir, f), "utf8"))];
        } catch (e) {
          err(`${dir}/${f}`, `invalid JSON: ${e.message}`);
          return null;
        }
      }).filter(Boolean)
    : [];

const categories = JSON.parse(fs.readFileSync(path.join(root, "categories.json"), "utf8")).map((c) => c.slug);
const subjects = read("subjects");
const exams = read("exams");
const subjectSlugs = new Set(subjects.map(([, s]) => s.slug));

function playlists(file, list, needSubject) {
  if (!Array.isArray(list)) return err(file, "playlists must be an array");
  list.forEach((p, i) => {
    const at = `playlists[${i}]`;
    if (!isStr(p.title) || !isStr(p.channel)) err(file, `${at} needs title and channel`);
    if (!isUrl(p.channelUrl)) err(file, `${at} bad channelUrl`);
    if (!isStr(p.playlistId) || !/^[A-Za-z0-9_-]{12,}$/.test(p.playlistId)) err(file, `${at} bad playlistId "${p.playlistId}"`);
    if (!LANGS.includes(p.language)) err(file, `${at} bad language "${p.language}"`);
    if (needSubject && p.subject && !subjectSlugs.has(p.subject)) warn.push(`${file}: ${at} subject "${p.subject}" has no subject file`);
  });
}
function resources(file, list) {
  if (!Array.isArray(list)) return err(file, "resources must be an array");
  list.forEach((r, i) => {
    if (!isStr(r.title) || !isStr(r.source)) err(file, `resources[${i}] needs title and source`);
    if (!isUrl(r.url)) err(file, `resources[${i}] bad url "${r.url}"`);
    if (!RTYPES.includes(r.type)) err(file, `resources[${i}] bad type "${r.type}"`);
  });
}

for (const [file, s] of subjects) {
  if (file !== `subjects/${s.slug}.json`) err(file, "slug does not match file name");
  if (!isStr(s.name) || !isStr(s.description)) err(file, "needs name and description");
  if (!Array.isArray(s.topics) || !s.topics.length) err(file, "needs topics");
  (s.topics ?? []).forEach((t, i) => {
    if (!isStr(t.name) || !Array.isArray(t.points) || !t.points.every(isStr)) err(file, `topics[${i}] malformed`);
  });
  playlists(file, s.playlists, false);
  resources(file, s.resources);
  (s.questions ?? []).forEach((q, i) => {
    if (!isStr(q.q) || !isStr(q.explanation) || !isStr(q.topic)) err(file, `questions[${i}] missing text`);
    if (!Array.isArray(q.options) || q.options.length !== 4 || !q.options.every(isStr)) err(file, `questions[${i}] needs 4 options`);
    else if (new Set(q.options).size !== 4) err(file, `questions[${i}] has duplicate options`);
    if (![0, 1, 2, 3].includes(q.answer)) err(file, `questions[${i}] answer must be 0-3`);
  });
  if (!Array.isArray(s.questions)) err(file, "questions must be an array");
}

const numbers = new Map();
for (const [file, e] of exams) {
  if (file !== `exams/${e.slug}.json`) err(file, "slug does not match file name");
  for (const k of ["name", "fullName", "conductingBody", "overview", "frequency", "mode", "lastVerified"])
    if (!isStr(e[k])) err(file, `missing ${k}`);
  if (!isUrl(e.officialSite)) err(file, "bad officialSite");
  if (!categories.includes(e.category)) err(file, `unknown category "${e.category}"`);
  if (typeof e.number !== "number") err(file, "number must be a number");
  else if (numbers.has(e.number)) err(file, `number ${e.number} also used by ${numbers.get(e.number)}`);
  else numbers.set(e.number, file);
  if (!e.eligibility || !isStr(e.eligibility.education) || !isStr(e.eligibility.age)) err(file, "eligibility needs education and age");
  if (!Array.isArray(e.stages) || !e.stages.every(isStr)) err(file, "stages must be strings");
  if (!Array.isArray(e.pattern) || !e.pattern.length) err(file, "needs pattern");
  (e.pattern ?? []).forEach((p, i) => {
    if (!isStr(p.name) || !isStr(p.sections)) err(file, `pattern[${i}] needs name and sections`);
    for (const k of ["questions", "marks", "duration", "negativeMarking"])
      if (p[k] !== undefined && typeof p[k] !== "string") err(file, `pattern[${i}].${k} must be a string`);
  });
  if (!Array.isArray(e.syllabus) || !e.syllabus.length) err(file, "needs syllabus");
  (e.syllabus ?? []).forEach((b, i) => {
    if (!isStr(b.section) || !Array.isArray(b.topics) || !b.topics.every(isStr)) err(file, `syllabus[${i}] malformed`);
  });
  if (!Array.isArray(e.subjects)) err(file, "subjects must be an array");
  (e.subjects ?? []).forEach((s) => {
    if (!subjectSlugs.has(s)) warn.push(`${file}: subject "${s}" has no subject file`);
  });
  resources(file, e.resources);
  if (e.samplePapers !== undefined) resources(file, e.samplePapers);
  playlists(file, e.playlists, true);
  (e.channels ?? []).forEach((c, i) => {
    if (!isStr(c.name) || !isUrl(c.url) || !isStr(c.why) || !LANGS.includes(c.language)) err(file, `channels[${i}] malformed`);
  });
  (e.communities ?? []).forEach((c, i) => {
    if (!isStr(c.name) || !isUrl(c.url) || !PLATFORMS.includes(c.platform)) err(file, `communities[${i}] malformed`);
  });
  if (e.studentPicks) {
    const sp = e.studentPicks;
    if (!Array.isArray(sp.groups) || !sp.groups.length || !sp.groups.every((g) => isStr(g.subject) && Array.isArray(g.names) && g.names.length && g.names.every(isStr)))
      err(file, "studentPicks.groups malformed");
    if (!Array.isArray(sp.sources) || !sp.sources.length || !sp.sources.every((s) => isStr(s.title) && isUrl(s.url) && isStr(s.platform)))
      err(file, "studentPicks.sources malformed");
    if (!isStr(sp.checked)) err(file, "studentPicks.checked missing");
  }
  if (!Array.isArray(e.channels) || !Array.isArray(e.communities)) err(file, "channels and communities must be arrays");
  if (!Array.isArray(e.tips) || !e.tips.every(isStr)) err(file, "tips must be strings");
}

console.log(`${exams.length} exams, ${subjects.length} subjects checked.`);
if (warn.length) console.log(`\nWarnings (${warn.length}):\n` + warn.join("\n"));
if (errors.length) {
  console.error(`\nErrors (${errors.length}):\n` + errors.join("\n"));
  process.exit(1);
}
console.log("All data files are valid.");
