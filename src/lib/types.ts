// Data model for the site. Content lives as JSON in /data and is loaded at build time.
// One file per exam (data/exams/<slug>.json) and one per shared subject (data/subjects/<slug>.json).

export type Language =
  | "Hindi"
  | "English"
  | "Hinglish"
  | "Bilingual"
  | "Odia"
  | "Telugu"
  | "Tamil"
  | "Malayalam"
  | "Marathi"
  | "Assamese"
  | "Bengali"
  | "Bodo"
  | "Dogri"
  | "Gujarati"
  | "Kannada"
  | "Kashmiri"
  | "Konkani"
  | "Maithili"
  | "Manipuri"
  | "Nepali"
  | "Punjabi"
  | "Sanskrit"
  | "Santali"
  | "Sindhi"
  | "Urdu";

/** A YouTube playlist. `playlistId` is the value of the `list=` URL parameter (starts with "PL"). */
export interface Playlist {
  title: string;
  channel: string;
  channelUrl: string;
  playlistId: string;
  language: Language;
  /** Subject slug this playlist teaches (exam files only; implied in subject files). */
  subject?: string;
  /** Approximate number of videos, if known. */
  videoCount?: number;
  /** One line on what it covers and who it suits. */
  note?: string;
}

export interface Channel {
  name: string;
  url: string;
  language: Language;
  /** One line: what this channel is best for. */
  why: string;
}

export type ResourceType =
  | "official"
  | "syllabus"
  | "previous-papers"
  | "book"
  | "pdf"
  | "notes"
  | "course"
  | "mock-test"
  | "website";

/** A free, legally available resource. Always a link to the original publisher. */
export interface Resource {
  title: string;
  url: string;
  /** Publisher, e.g. "NCERT", "UPSC", "NPTEL". */
  source: string;
  type: ResourceType;
  note?: string;
}

export interface Community {
  name: string;
  url: string;
  platform: "Reddit" | "Telegram" | "Quora" | "Forum" | "Discord";
  note?: string;
}

/** What students recommend, read from public question-and-answer threads. */
export interface StudentPicks {
  groups: { subject: string; names: string[] }[];
  /** The threads the names were read from. */
  sources: { title: string; url: string; platform: "Quora" | "Reddit" | "Forum" }[];
  /** ISO date the threads were read. */
  checked: string;
}

export interface Question {
  q: string;
  /** Exactly four options. */
  options: [string, string, string, string];
  /** Index (0-3) of the correct option. */
  answer: number;
  explanation: string;
  topic: string;
}

export interface NoteTopic {
  /** Topic name, e.g. "Percentages". */
  name: string;
  /** 4-8 short revision points: formulas, rules, facts, common traps. */
  points: string[];
}

export interface Subject {
  slug: string;
  name: string;
  description: string;
  /** Revision notes, topic by topic. */
  topics: NoteTopic[];
  playlists: Playlist[];
  resources: Resource[];
  questions: Question[];
}

export interface PaperPattern {
  /** Stage or paper name, e.g. "Tier I" or "Paper II: General Ability Test". */
  name: string;
  /** Sections or subjects tested, as text. */
  sections: string;
  questions?: string;
  marks?: string;
  duration?: string;
  negativeMarking?: string;
}

export interface SyllabusBlock {
  /** Section name as the exam calls it. */
  section: string;
  /** Slug of the matching shared subject in data/subjects, if one exists. */
  subject?: string;
  topics: string[];
}

export type CategorySlug =
  | "civil-services"
  | "engineering"
  | "medical"
  | "management-commerce"
  | "law-liberal-arts"
  | "defence"
  | "ssc-central"
  | "banking-insurance"
  | "railways-psu-research"
  | "teaching-specialized";

export interface Exam {
  slug: string;
  /** Sort key within the whole list; the site shows a running number computed from the final order. */
  number: number;
  /** Short name, e.g. "SSC CGL". */
  name: string;
  fullName: string;
  category: CategorySlug;
  conductingBody: string;
  officialSite: string;
  /** Two or three sentences: what the exam is and what job or admission it leads to. */
  overview: string;
  frequency: string;
  mode: string;
  eligibility: {
    education: string;
    age: string;
    other?: string;
  };
  /** Selection stages in order. */
  stages: string[];
  pattern: PaperPattern[];
  syllabus: SyllabusBlock[];
  /** Shared subject slugs relevant to this exam, most important first. */
  subjects: string[];
  /** Official notification, syllabus and past-paper pages, plus other free resources. */
  resources: Resource[];
  /** Official sample, model and previous-year question papers (links to the publisher). */
  samplePapers?: Resource[];
  channels: Channel[];
  playlists: Playlist[];
  communities: Community[];
  /** Teachers and channels that students recommend in public threads, grouped by subject. */
  studentPicks?: StudentPicks;
  /** 4-6 practical preparation tips. */
  tips: string[];
  /** ISO date the facts were last checked. */
  lastVerified: string;
}
