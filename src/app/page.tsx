import Link from "next/link";
import { ArrowRight, BookOpen, FileText, LayoutGrid, ListChecks, PlayCircle } from "lucide-react";
import { CategoryIcon } from "@/components/icons";
import { SubjectIcon } from "@/components/icons";
import { SavedExams } from "@/components/Saved";
import { ExamCard, SectionHeading, SubjectCard } from "@/components/ui";
import { examsIn, getCategories, getExams, getSubjects, subjectColor, totals } from "@/lib/data";
import { T } from "@/components/Lang";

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
    color: colorOf[e.category]?.color ?? "lilac",
    icon: colorOf[e.category]?.icon ?? "book",
  }));
  const popularSlugs = [
    "upsc-cse", "jee-main", "neet-ug", "ssc-cgl", "cat", "gate", "sbi-po", "ibps-po", "rrb-ntpc", "nda-na",
    "clat-ug", "cuet-ug", "ctet", "ugc-net", "jee-advanced", "ssc-chsl", "rrb-group-d", "cds", "neet-pg", "ibps-clerk",
  ];
  const popular = popularSlugs.map((slug) => summaries.find((e) => e.slug === slug)).filter((e) => e !== undefined);
  const catName = Object.fromEntries(getExams().map((e) => [e.slug, colorOf[e.category]?.short ?? ""]));
  const stats = [
    { n: t.exams, label: "exams", icon: LayoutGrid },
    { n: t.playlists, label: "YouTube playlists", icon: PlayCircle },
    { n: t.notes, label: "note topics", icon: BookOpen },
    { n: t.resources, label: "free resources", icon: FileText },
    { n: t.questions, label: "practice questions", icon: ListChecks },
  ];

  return (
    <div className="space-y-16">
      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="chip">
            <span className="size-2 rounded-full bg-[var(--mint)] ring-1 ring-black/20" />
            <T>Free for every student</T>
          </p>
          <h1 className="mt-4 text-[40px] font-extrabold md:text-[58px]">
            <T>One exam.</T>
            <br />
            <T>Everything to</T>{" "}
            <span className="rounded-lg bg-highlight px-2 whitespace-nowrap text-[#1d1a15]">
              <T>study it.</T>
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-[17px] text-ink-2">
            Pick your exam and get its syllabus, pattern, the best YouTube playlists by subject, revision notes,
            official and sample papers, and practice questions in one place.
          </p>
          <p className="mt-2 max-w-xl text-ink-3">No sign-up, no fees. Every link goes to the original free source.</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href="/exams/" className="btn btn-dark">
              <LayoutGrid className="size-4" aria-hidden /> <T>Find your exam</T>
            </Link>
            <Link href="/sample-papers/" className="btn">
              <FileText className="size-4" aria-hidden /> <T>Sample papers</T>
            </Link>
            <Link href="/videos/" className="btn">
              <PlayCircle className="size-4" aria-hidden /> <T>Video library</T>
            </Link>
          </div>
        </div>
        <div className="card overflow-hidden">
          <p className="label border-b border-edge px-5 py-3"><T>What’s inside</T></p>
          <ul className="divide-y divide-edge">
            {stats.map((s) => (
              <li key={s.label} className="flex items-center gap-4 px-5 py-3.5">
                <s.icon className="size-[18px] text-ink-3" aria-hidden />
                <span className="flex-1 font-semibold"><T>{s.label}</T></span>
                <span className="num text-2xl font-medium">{s.n}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="cats">
        <SectionHeading id="cats" title="Browse by category" href="/exams/" hrefLabel={`All ${t.exams} exams`} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {categories.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}/`} className={`c-${c.color} card press p-4`}>
              <div className="flex items-start justify-between">
                <span className="tile size-10">
                  <CategoryIcon name={c.icon} className="size-5" />
                </span>
                <span className="num text-xl font-medium">{examsIn(c.slug).length}</span>
              </div>
              <p className="mt-4 text-[15px] leading-tight font-bold">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {popular.length > 0 && (
        <section aria-labelledby="popular" className="grid grid-cols-1 gap-6 lg:grid-cols-[0.42fr_1fr]">
          <div>
            <p className="label">Top {popular.length}</p>
            <h2 id="popular" className="mt-1 text-4xl font-extrabold md:text-5xl"><T>Most popular</T></h2>
            <p className="mt-3 max-w-xs text-ink-2">The exams most students prepare for. Open one to start.</p>
          </div>
          <ol className="card grid grid-cols-1 gap-x-8 p-2 sm:grid-cols-2">
            {popular.map((e, i) => (
              <li key={e.slug} className={`c-${e.color} border-b border-edge last:border-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-0`}>
                <Link href={`/exams/${e.slug}/`} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-hover">
                  <span className="num w-7 text-lg text-ink-3">{String(i + 1).padStart(2, "0")}</span>
                  <span className="tile size-8">
                    <CategoryIcon name={e.icon} className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] leading-tight font-bold">{e.name}</span>
                    <span className="block text-xs text-ink-3">{catName[e.slug]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {subjects.length > 0 && (
        <section aria-labelledby="quick">
          <SectionHeading id="quick" title="Jump to a subject" />
          <div className="flex flex-wrap gap-2">
            {subjects.map((x) => (
              <Link key={x.slug} href={`/subjects/${x.slug}/`} className={`c-${subjectColor(x.slug)} chip min-h-9 ps-1.5`}>
                <span className="tile size-6 rounded-md">
                  <SubjectIcon slug={x.slug} className="size-3.5" />
                </span>
                {x.name}
              </Link>
            ))}
          </div>
        </section>
      )}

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
                  <span className="tile size-6 rounded-md">
                    <CategoryIcon name={c.icon} className="size-3.5" />
                  </span>
                  Category {c.number}
                </p>
                <h2 id={`h-${c.slug}`} className="mt-3 text-3xl font-extrabold md:text-[40px]">
                  {c.name}
                </h2>
                <p className="mt-2 max-w-xl text-ink-2">{c.description}</p>
              </div>
              <Link href={`/category/${c.slug}/`} className="btn">
                All {list.length} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.slice(0, 8).map((e) => (
                <ExamCard key={e.slug} exam={e} color={c.color} icon={c.icon} />
              ))}
            </div>
          </section>
        );
      })}

      <section aria-labelledby="subj">
        <SectionHeading id="subj" title="Study by subject" count={subjects.length} href="/subjects/" hrefLabel="All subjects" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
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
