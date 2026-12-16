import Link from "next/link";
import { ArrowRight, BookOpen, FileText, LayoutGrid, ListChecks, PlayCircle } from "lucide-react";
import { CategoryIcon } from "@/components/icons";
import { SavedExams } from "@/components/Saved";
import { ExamCard, SectionHeading, SubjectCard } from "@/components/ui";
import { examsIn, getCategories, getExams, getSubjects, subjectColor, totals } from "@/lib/data";

export default function Home() {
  const categories = getCategories();
  const subjects = getSubjects();
  const t = totals();
  const colorOf = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const summaries = getExams().map((e) => ({
    slug: e.slug,
    number: e.number,
    name: e.name,
    fullName: e.fullName,
    conductingBody: e.conductingBody,
    color: colorOf[e.category]?.color ?? "amber",
    icon: colorOf[e.category]?.icon ?? "book",
  }));
  const stats = [
    { n: t.exams, label: "exams", icon: LayoutGrid },
    { n: t.playlists, label: "YouTube playlists", icon: PlayCircle },
    { n: t.notes, label: "note topics", icon: BookOpen },
    { n: t.resources, label: "free resources", icon: FileText },
    { n: t.questions, label: "practice questions", icon: ListChecks },
  ];

  return (
    <div className="space-y-16">
      <section className="hero px-6 py-10 md:px-12 md:py-16">
        <p className="chip">
          <span className="size-2 rounded-full bg-saffron" />
          Free for every student. No sign-up.
        </p>
        <h1 className="mt-6 max-w-3xl text-[42px] font-semibold md:text-[68px]">
          Everything you need to <em className="text-saffron">crack</em> your exam, in one place.
        </h1>
        <p className="mt-5 max-w-2xl text-[17px] text-ink-2">
          Pick your exam and get its syllabus and pattern, the best YouTube playlists by subject, revision notes,
          official and sample papers, and practice questions. Every link goes to the original free source.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/exams/" className="btn btn-saffron">
            <LayoutGrid className="size-4" aria-hidden /> Find your exam
          </Link>
          <Link href="/sample-papers/" className="btn">
            <FileText className="size-4" aria-hidden /> Sample papers
          </Link>
          <Link href="/videos/" className="btn">
            <PlayCircle className="size-4" aria-hidden /> Video library
          </Link>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-edge pt-8 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="font-display num text-4xl font-semibold">{s.n}</dd>
              <dt className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-ink-3">
                <s.icon className="size-3.5" aria-hidden /> {s.label}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="cats">
        <SectionHeading id="cats" title="Browse by category" href="/exams/" hrefLabel={`All ${t.exams} exams`} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => {
            const list = examsIn(c.slug);
            return (
              <Link key={c.slug} href={`/category/${c.slug}/`} className={`c-${c.color} card press topline p-6 pt-7`}>
                <div className="flex items-center gap-4">
                  <span className="tile size-12">
                    <CategoryIcon name={c.icon} className="size-6" />
                  </span>
                  <div>
                    <p className="font-display text-[22px] leading-tight font-semibold">{c.name}</p>
                    <p className="num text-[13px] font-semibold text-ink-3">{list.length} exams</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-ink-2">{c.description}</p>
                <p className="mt-4 line-clamp-1 text-[13px] font-semibold text-ink-3">
                  {list.slice(0, 5).map((e) => e.name).join(" · ")}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="saved">
        <SectionHeading id="saved" title="Your saved exams" />
        <SavedExams exams={summaries} compact />
      </section>

      {categories.map((c) => {
        const list = examsIn(c.slug);
        if (!list.length) return null;
        return (
          <section key={c.slug} aria-labelledby={`h-${c.slug}`} className={`c-${c.color}`}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="label flex items-center gap-2">
                  <span className="h-[3px] w-8 rounded-full bg-cat" />
                  Category {c.number}
                </p>
                <h2 id={`h-${c.slug}`} className="mt-3 text-3xl font-semibold md:text-[40px]">
                  {c.name}
                </h2>
                <p className="mt-2 max-w-xl text-ink-2">{c.description}</p>
              </div>
              <Link href={`/category/${c.slug}/`} className="btn">
                All {list.length} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((e) => (
                <ExamCard key={e.slug} exam={e} color={c.color} icon={c.icon} />
              ))}
            </div>
          </section>
        );
      })}

      <section aria-labelledby="subj">
        <SectionHeading id="subj" title="Study by subject" count={subjects.length} href="/subjects/" hrefLabel="All subjects" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {subjects.map((s) => (
            <SubjectCard
              key={s.slug}
              color={subjectColor(s.slug)}
              subject={{
                slug: s.slug,
                name: s.name,
                notes: s.topics.length,
                playlists: s.playlists.length,
                questions: s.questions.length,
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
