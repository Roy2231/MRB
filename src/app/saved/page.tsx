import type { Metadata } from "next";
import { SavedExams } from "@/components/Saved";
import { getCategories, getExams } from "@/lib/data";

export const metadata: Metadata = { title: "Saved exams" };

export default function SavedPage() {
  const by = Object.fromEntries(getCategories().map((c) => [c.slug, c]));
  const exams = getExams().map((e) => ({
    slug: e.slug,
    number: e.number,
    name: e.name,
    fullName: e.fullName,
    conductingBody: e.conductingBody,
    color: by[e.category]?.color ?? "lilac",
    icon: by[e.category]?.icon ?? "book",
  }));
  return (
    <div>
      <h1 className="text-4xl font-extrabold md:text-5xl">Saved exams</h1>
      <p className="mt-3 mb-8 max-w-2xl text-ink-2">The exams you are preparing for, kept in this browser.</p>
      <SavedExams exams={exams} />
    </div>
  );
}
