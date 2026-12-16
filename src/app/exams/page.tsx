import type { Metadata } from "next";
import ExamBrowser from "@/components/ExamBrowser";
import { getCategories, getExams } from "@/lib/data";
import { T } from "@/components/Lang";

export const metadata: Metadata = {
  title: "All exams",
  description: "Every exam covered, with syllabus, playlists, notes and free official material.",
};

export default function ExamsPage() {
  const categories = getCategories();
  const by = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const exams = getExams().map((e) => ({
    slug: e.slug,
    number: e.number,
    name: e.name,
    fullName: e.fullName,
    conductingBody: e.conductingBody,
    category: e.category,
    color: by[e.category]?.color ?? "lilac",
    icon: by[e.category]?.icon ?? "book",
  }));
  return (
    <div>
      <h1 className="text-4xl font-extrabold md:text-5xl"><T>All exams</T></h1>
      <p className="mt-3 mb-8 max-w-2xl text-ink-2">
        Open an exam for its pattern, syllabus, subject-wise playlists, notes, official papers and practice questions.
      </p>
      <ExamBrowser exams={exams} categories={categories.map((c) => ({ slug: c.slug, short: c.short, color: c.color }))} />
    </div>
  );
}
