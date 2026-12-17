import type { Metadata } from "next";
import { SavedExams } from "@/components/Saved";
import { MyDownloads } from "@/components/Downloads";
import { downloadTitles, getCategories, getExams } from "@/lib/data";

export const metadata: Metadata = { title: "Saved exams and downloads" };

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
      <p className="mt-3 mb-8 max-w-2xl text-ink-2">
        The exams you are preparing for and the files you have downloaded. Both stay on this device and browser, so
        they are still here when you come back.
      </p>
      <SavedExams exams={exams} />
      <h2 className="mt-12 mb-4 text-2xl font-extrabold">Your downloads</h2>
      <MyDownloads titles={downloadTitles()} />
    </div>
  );
}
