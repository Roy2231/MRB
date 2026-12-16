import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { CategoryIcon } from "@/components/icons";
import { downloadFor, examsIn, getCategories, officialPapersFor, samplePaperFor } from "@/lib/data";
import { T } from "@/components/Lang";

export const metadata: Metadata = {
  title: "Sample papers",
  description: "Timed sample papers for every exam, plus links to official sample and previous-year papers.",
};

export default function SamplePapersPage() {
  return (
    <div>
      <h1 className="text-4xl font-extrabold md:text-5xl"><T>Sample papers</T></h1>
      <p className="mt-3 mb-10 max-w-2xl text-ink-2">
        Take a timed sample paper on this site and see every answer explained, download it as a PDF to print, or open the official sample and
        previous-year papers from the conducting body.
      </p>
      <div className="space-y-12">
        {getCategories().map((c) => {
          const exams = examsIn(c.slug);
          if (!exams.length) return null;
          return (
            <section key={c.slug} className={`c-${c.color}`} aria-labelledby={`sp-${c.slug}`}>
              <div className="mb-4 flex items-center gap-3">
                <span className="tile size-9">
                  <CategoryIcon name={c.icon} className="size-[18px]" />
                </span>
                <h2 id={`sp-${c.slug}`} className="text-2xl font-extrabold">
                  {c.name}
                </h2>
              </div>
              <ul className="card divide-y divide-edge overflow-hidden">
                {exams.map((e) => {
                  const n = samplePaperFor(e).reduce((t, s) => t + s.questions.length, 0);
                  const official = officialPapersFor(e);
                  const pdf = n ? downloadFor("papers", e.slug) : null;
                  return (
                    <li key={e.slug} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
                      <div className="min-w-[200px] flex-1">
                        <Link href={`/exams/${e.slug}/`} className="text-[16px] font-bold hover:underline">
                          {e.name}
                        </Link>
                        <p className="text-[13px] text-ink-3">
                          {n ? `${n}-question timed paper` : "Timed paper coming soon"}
                          {official.length ? ` · ${official.length} official paper link${official.length > 1 ? "s" : ""}` : ""}
                        </p>
                      </div>
                      {official[0] && (
                        <a href={official[0].url} target="_blank" rel="noopener noreferrer" className="btn min-h-9 px-4 text-[13px]">
                          Official papers <ArrowUpRight className="size-3.5" aria-hidden />
                        </a>
                      )}
                      {pdf && (
                        <a href={pdf.href} download={`${e.slug}-sample-paper.pdf`} className="btn min-h-9 px-4 text-[13px]">
                          <Download className="size-3.5" aria-hidden /> PDF
                        </a>
                      )}
                      {n > 0 && (
                        <Link href={`/exams/${e.slug}/sample-paper/`} className="btn btn-dark min-h-9 px-4 text-[13px]">
                          Take paper <ArrowRight className="size-3.5" aria-hidden />
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
