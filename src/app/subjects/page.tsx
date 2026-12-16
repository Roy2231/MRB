import type { Metadata } from "next";
import { SubjectCard } from "@/components/ui";
import { getSubjects, subjectColor } from "@/lib/data";
import { T } from "@/components/Lang";

export const metadata: Metadata = {
  title: "Subjects and notes",
  description: "Revision notes, YouTube playlists, free books and practice questions for every subject.",
};

export default function SubjectsPage() {
  const subjects = getSubjects();
  return (
    <div>
      <h1 className="text-4xl font-extrabold md:text-5xl"><T>Subjects & notes</T></h1>
      <p className="mt-3 mb-8 max-w-2xl text-ink-2">
        Most exams share the same subjects. Each subject has topic-wise revision notes, playlists, free books and a
        question bank.
      </p>
      {subjects.length === 0 && <p className="card p-8 text-center text-ink-2">Subjects are being added.</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {subjects.map((s) => (
          <SubjectCard
            key={s.slug}
            color={subjectColor(s.slug)}
            subject={{ slug: s.slug, name: s.name, notes: s.topics.length, playlists: s.playlists.length, questions: s.questions.length }}
          />
        ))}
      </div>
    </div>
  );
}
