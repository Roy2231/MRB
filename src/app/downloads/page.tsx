import { MyDownloads } from "@/components/Downloads";
import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { CategoryIcon, SubjectIcon } from "@/components/icons";
import { downloadFor, downloadTitles, examsIn, getCategories, getSubjects, subjectColor } from "@/lib/data";
import { T } from "@/components/Lang";

export const metadata: Metadata = {
  title: "Free downloads: notes, sample papers and exam guides",
  description: "Download free PDF revision notes, printable sample papers with answers, and exam guides for India's top exams.",
};

function Pdf({ href, name, label, size }: { href: string; name: string; label: string; size: string }) {
  return (
    <a href={href} download={name} className="btn min-h-9 shrink-0 px-3.5 text-[13px]">
      <Download className="size-3.5" aria-hidden />
      {label}
      <span className="num text-[11px] text-ink-3">{size}</span>
    </a>
  );
}

function YourDownloads() {
  return <MyDownloads titles={downloadTitles()} hideWhenEmpty heading="Your downloads" />;
}

export default function DownloadsPage() {
  const notes = getSubjects()
    .map((s) => ({ s, file: downloadFor("notes", s.slug) }))
    .filter((x) => x.file);
  const groups = getCategories().map((c) => ({
    c,
    exams: examsIn(c.slug).map((e) => ({
      e,
      guide: downloadFor("guides", e.slug),
      paper: downloadFor("papers", e.slug),
    })),
  }));
  const count =
    notes.length + groups.reduce((n, g) => n + g.exams.reduce((m, x) => m + (x.guide ? 1 : 0) + (x.paper ? 1 : 0), 0), 0);

  return (
    <div>
      <h1 className="text-4xl font-extrabold md:text-5xl"><T>Downloads</T></h1>
      <p className="mt-3 max-w-2xl text-ink-2">
        <span className="num font-bold text-ink">{count}</span> free PDFs to keep on your phone or print: revision
        notes for every subject, a sample paper with answers and explanations for each exam, and an exam guide with
        the pattern, syllabus checklist, tips and links to official material.
      </p>
      <nav aria-label="On this page" className="mt-5 mb-10 flex flex-wrap gap-2">
        <a href="#notes" className="chip">
          Notes <span className="num text-ink-3">{notes.length}</span>
        </a>
        {groups.map((g) =>
          g.exams.length ? (
            <a key={g.c.slug} href={`#d-${g.c.slug}`} className="chip">
              {g.c.short ?? g.c.name}
            </a>
          ) : null,
        )}
      </nav>

      <YourDownloads />

      <section aria-labelledby="notes">
        <h2 id="notes" className="mb-4 scroll-mt-24 text-2xl font-extrabold">
          Subject notes
        </h2>
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {notes.map(({ s, file }) => (
            <li key={s.slug} className={`card c-${subjectColor(s.slug)} flex flex-wrap items-center gap-3 p-4`}>
              <span className="tile size-10 shrink-0">
                <SubjectIcon slug={s.slug} className="size-5" />
              </span>
              <div className="min-w-[150px] flex-1">
                <Link href={`/subjects/${s.slug}/`} className="block font-bold hover:underline">
                  {s.name}
                </Link>
                <p className="text-[13px] text-ink-3">
                  {s.topics.length} topics · {s.questions.length} questions
                </p>
              </div>
              <Pdf href={file!.href} name={`${s.slug}-notes.pdf`} label="Notes" size={file!.size} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12 space-y-12">
        {groups.map(({ c, exams }) =>
          exams.length ? (
            <section key={c.slug} className={`c-${c.color}`} aria-labelledby={`d-${c.slug}`}>
              <div className="mb-4 flex items-center gap-3">
                <span className="tile size-9">
                  <CategoryIcon name={c.icon} className="size-[18px]" />
                </span>
                <h2 id={`d-${c.slug}`} className="scroll-mt-24 text-2xl font-extrabold">
                  {c.name}
                </h2>
              </div>
              <ul className="card divide-y divide-edge overflow-hidden">
                {exams.map(({ e, guide, paper }) => (
                  <li key={e.slug} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
                    <div className="min-w-[180px] flex-1">
                      <Link href={`/exams/${e.slug}/`} className="text-[16px] font-bold hover:underline">
                        {e.name}
                      </Link>
                      <p className="truncate text-[13px] text-ink-3">{e.fullName}</p>
                    </div>
                    {guide && <Pdf href={guide.href} name={`${e.slug}-exam-guide.pdf`} label="Exam guide" size={guide.size} />}
                    {paper && <Pdf href={paper.href} name={`${e.slug}-sample-paper.pdf`} label="Sample paper" size={paper.size} />}
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}
      </div>
    </div>
  );
}
