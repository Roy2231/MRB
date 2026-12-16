import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About and sources" };

const blocks = [
  {
    h: "What this site is",
    p: `${site.name} is a free study index for India's competitive exams. For each exam it gathers the pattern, syllabus, subject-wise YouTube playlists, revision notes, official papers and practice questions on one page.`,
  },
  {
    h: "Where the material comes from",
    p: "Exam facts come from the conducting body's notification. PDFs, books and papers are linked from their original publisher: UPSC, SSC, IBPS, RRBs, NTA, NCERT, NIOS, NPTEL, SWAYAM and similar. Videos are embedded from the creator's own YouTube channel.",
  },
  {
    h: "What it does not do",
    p: "It does not host or link to pirated books or paid course material. If a book is not free from its publisher, it is not here.",
  },
  {
    h: "Notes and questions",
    p: "The revision notes and practice questions are written for this site. They are for revision, not a replacement for the standard textbooks or official past papers.",
  },
  {
    h: "Check before you rely on it",
    p: "Eligibility, dates and patterns change with every notification. Each exam page shows the date it was last checked. Always confirm against the official site before applying.",
  },
  {
    h: "Your data",
    p: "There are no accounts. Saved exams and the theme setting stay in your browser. YouTube is only contacted when you press play on a video.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl font-extrabold md:text-5xl">About & sources</h1>
      <div className="mt-8 space-y-3">
        {blocks.map((b) => (
          <section key={b.h} className="card p-5">
            <h2 className="text-lg font-extrabold">{b.h}</h2>
            <p className="mt-2 text-ink-2">{b.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
