import fs from "node:fs";
import path from "node:path";
import type { CategorySlug, Exam, Subject } from "./types";

export interface Category {
  slug: CategorySlug;
  number: number;
  name: string;
  short: string;
  description: string;
  color: string;
  icon: string;
}

const dataDir = path.join(process.cwd(), "data");

function readDir<T>(dir: string): T[] {
  const full = path.join(dataDir, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(full, f), "utf8")) as T);
}

let cache: { categories: Category[]; exams: Exam[]; subjects: Subject[] } | null = null;

function load() {
  if (cache) return cache;
  const categories = JSON.parse(
    fs.readFileSync(path.join(dataDir, "categories.json"), "utf8"),
  ) as Category[];
  // Order exams by category, then by their sort key, and give each a running number for display.
  const order = new Map(categories.map((c, i) => [c.slug as string, i]));
  const exams = readDir<Exam>("exams")
    .sort((a, b) => (order.get(a.category) ?? 99) - (order.get(b.category) ?? 99) || a.number - b.number)
    .map((e, i) => ({ ...e, number: i + 1 }));
  const subjects = readDir<Subject>("subjects").sort((a, b) => a.name.localeCompare(b.name));
  cache = { categories, exams, subjects };
  return cache;
}

export const getCategories = () => load().categories;
export const getExams = () => load().exams;
export const getSubjects = () => load().subjects;
export const getExam = (slug: string) => load().exams.find((e) => e.slug === slug);
export const getSubject = (slug: string) => load().subjects.find((s) => s.slug === slug);
export const getCategory = (slug: string) => load().categories.find((c) => c.slug === slug);
export const examsIn = (category: string) => load().exams.filter((e) => e.category === category);
export const examsUsing = (subject: string) =>
  load().exams.filter((e) => e.subjects.includes(subject));

// Subjects have no category of their own, so give each a stable colour from the palette.
const palette = ["sky", "coral", "lime", "lilac", "lemon", "rose", "mint", "peach", "aqua", "sand"];
export function subjectColor(slug: string) {
  const i = load().subjects.findIndex((s) => s.slug === slug);
  return palette[(i < 0 ? 0 : i) % palette.length];
}

export function totals() {
  const { exams, subjects } = load();
  const ids = new Set<string>();
  let resources = 0;
  let questions = 0;
  let notes = 0;
  for (const e of exams) {
    e.playlists.forEach((p) => ids.add(p.playlistId));
    resources += e.resources.length;
  }
  for (const s of subjects) {
    s.playlists.forEach((p) => ids.add(p.playlistId));
    resources += s.resources.length;
    questions += s.questions.length;
    notes += s.topics.length;
  }
  return { exams: exams.length, subjects: subjects.length, playlists: ids.size, resources, questions, notes };
}

export interface PaperSection {
  slug: string;
  name: string;
  questions: Subject["questions"];
}

/** The on-site sample paper for an exam: one section per subject, built from the question bank. */
export function samplePaperFor(exam: Exam): PaperSection[] {
  return exam.subjects
    .map((slug) => getSubject(slug))
    .filter((s): s is Subject => !!s && s.questions.length > 0)
    .map((s) => ({ slug: s.slug, name: s.name, questions: s.questions }));
}

/** Official papers for an exam: the dedicated list plus any past-paper or mock links among its resources. */
export function officialPapersFor(exam: Exam) {
  const extra = exam.resources.filter((r) => r.type === "previous-papers" || r.type === "mock-test");
  const seen = new Set<string>();
  return [...(exam.samplePapers ?? []), ...extra].filter((r) => !seen.has(r.url) && seen.add(r.url));
}

export type DownloadKind = "notes" | "papers" | "guides";

export interface Download {
  href: string;
  /** Size as text, e.g. "120 KB". */
  size: string;
}

/** A PDF built by scripts/build-downloads.mjs, if it exists in public/downloads. */
export function downloadFor(kind: DownloadKind, slug: string): Download | null {
  const file = path.join(process.cwd(), "public", "downloads", kind, `${slug}.pdf`);
  if (!fs.existsSync(file)) return null;
  const kb = Math.max(1, Math.round(fs.statSync(file).size / 1024));
  return { href: `/downloads/${kind}/${slug}.pdf`, size: kb >= 1000 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB` };
}

export interface SourceSite {
  host: string;
  /** Publisher name as written in the data, e.g. "NCERT". */
  name: string;
  /** Number of links on the site that point to it. */
  links: number;
}

const officialHost = /(\.gov\.in|\.nic\.in|\.ac\.in|\.edu\.in|\.res\.in|\.gov)$/;

/** Every website the site links to, counted from the data, split into official bodies and other sites. */
export function sourceSites() {
  const { exams, subjects } = load();
  const byHost = new Map<string, { names: Map<string, number>; links: number }>();
  const add = (url: string, name: string) => {
    let host: string;
    try {
      host = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return;
    }
    const entry = byHost.get(host) ?? { names: new Map(), links: 0 };
    entry.links++;
    entry.names.set(name, (entry.names.get(name) ?? 0) + 1);
    byHost.set(host, entry);
  };
  for (const e of exams) {
    add(e.officialSite, e.conductingBody);
    [...e.resources, ...(e.samplePapers ?? [])].forEach((r) => add(r.url, r.source));
  }
  for (const s of subjects) s.resources.forEach((r) => add(r.url, r.source));
  const all: SourceSite[] = [...byHost.entries()]
    .map(([host, v]) => ({
      host,
      name: [...v.names.entries()].sort((a, b) => b[1] - a[1])[0][0],
      links: v.links,
    }))
    .sort((a, b) => b.links - a.links || a.host.localeCompare(b.host));
  return {
    official: all.filter((s) => officialHost.test(s.host)),
    other: all.filter((s) => !officialHost.test(s.host)),
  };
}

/** YouTube channels whose playlists or channel pages are linked, with how many playlists each has here. */
export function sourceChannels() {
  const { exams, subjects } = load();
  const map = new Map<string, { name: string; url: string; playlists: Set<string> }>();
  const touch = (name: string, url: string) => {
    const key = name.toLowerCase();
    if (!map.has(key)) map.set(key, { name, url, playlists: new Set() });
    return map.get(key)!;
  };
  for (const e of exams) {
    e.channels.forEach((c) => touch(c.name, c.url));
    e.playlists.forEach((p) => touch(p.channel, p.channelUrl).playlists.add(p.playlistId));
  }
  for (const s of subjects) s.playlists.forEach((p) => touch(p.channel, p.channelUrl).playlists.add(p.playlistId));
  return [...map.values()]
    .map((c) => ({ name: c.name, url: c.url, playlists: c.playlists.size }))
    .sort((a, b) => b.playlists - a.playlists || a.name.localeCompare(b.name));
}

/** Display name for every downloadable PDF, keyed by its path, for the reader's own downloads list. */
export function downloadTitles(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of getSubjects()) {
    const f = downloadFor("notes", s.slug);
    if (f) out[f.href] = `${s.name}: notes`;
  }
  for (const e of getExams()) {
    const g = downloadFor("guides", e.slug);
    if (g) out[g.href] = `${e.name}: exam guide`;
    const p = downloadFor("papers", e.slug);
    if (p) out[p.href] = `${e.name}: sample paper`;
  }
  return out;
}
