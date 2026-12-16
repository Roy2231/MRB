import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SamplePaper from "@/components/SamplePaper";
import { Breadcrumb } from "@/components/ui";
import { getCategory, getExam, getExams, samplePaperFor } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getExams().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = getExam((await params).slug);
  return e
    ? { title: `${e.name} sample paper`, description: `Free timed sample paper for ${e.name} with answers and explanations.` }
    : {};
}

export default async function SamplePaperPage({ params }: Props) {
  const exam = getExam((await params).slug);
  if (!exam) notFound();
  const cat = getCategory(exam.category);
  const sections = samplePaperFor(exam);
  return (
    <div className={`c-${cat?.color ?? "lilac"}`}>
      <Breadcrumb
        items={[
          { href: "/", label: "Home" },
          { href: `/exams/${exam.slug}/`, label: exam.name },
          { label: "Sample paper" },
        ]}
      />
      <h1 className="text-4xl font-extrabold md:text-5xl">{exam.name} sample paper</h1>
      <p className="mt-3 mb-8 max-w-2xl text-ink-2">A timed practice paper covering this exam’s subjects, with answers explained.</p>
      {sections.length === 0 ? (
        <p className="card p-8 text-center text-ink-2">
          The sample paper for this exam is being prepared. Use the official papers on the exam page meanwhile.
        </p>
      ) : (
        <SamplePaper examName={exam.name} examHref={`/exams/${exam.slug}/`} sections={sections} />
      )}
    </div>
  );
}
