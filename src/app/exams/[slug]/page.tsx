import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, ExternalLink } from "lucide-react";
import { CategoryIcon, SubjectIcon } from "@/components/icons";
import PlaylistCard from "@/components/PlaylistCard";
import Quiz, { type QuizQuestion } from "@/components/Quiz";
import { SaveButton } from "@/components/Saved";
import { Breadcrumb, DownloadButton, ResourceList, SectionHeading } from "@/components/ui";
import { downloadFor, getCategory, getExam, getExams, getSubject, officialPapersFor, samplePaperFor, subjectColor } from "@/lib/data";
import type { Playlist } from "@/lib/types";
import { ContentLanguageNote, LangGroup, LangOnly, T, VideoLanguageNote } from "@/components/Lang";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getExams().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = getExam((await params).slug);
  if (!e) return {};
  return {
    title: `${e.name}: syllabus, playlists, notes and free material`,
    description: `Free ${e.name} preparation: exam pattern, syllabus, subject-wise YouTube playlists, notes, official papers and practice questions.`,
  };
}

export default async function ExamPage({ params }: Props) {
  const exam = getExam((await params).slug);
  if (!exam) notFound();
  const cat = getCategory(exam.category);
  const color = cat?.color ?? "lilac";
  const subjects = exam.subjects.map(getSubject).filter((s) => s !== undefined);

  // Group the exam's own playlists by subject; untagged ones are exam-specific.
  const groups = new Map<string, { name: string; slug?: string; items: Playlist[] }>();
  const seen = new Set<string>();
  for (const p of exam.playlists) {
    if (seen.has(p.playlistId)) continue;
    seen.add(p.playlistId);
    const s = p.subject ? getSubject(p.subject) : undefined;
    const key = s?.slug ?? "_exam";
    if (!groups.has(key)) groups.set(key, { name: s?.name ?? `${exam.name} specific`, slug: s?.slug, items: [] });
    groups.get(key)!.items.push(p);
  }
  // Top up with the shared subject library so every subject has at least a couple of playlists.
  for (const s of subjects) {
    const g = groups.get(s.slug) ?? { name: s.name, slug: s.slug, items: [] };
    for (const p of s.playlists) {
      if (g.items.length >= 3) break;
      if (seen.has(p.playlistId)) continue;
      seen.add(p.playlistId);
      g.items.push(p);
    }
    if (g.items.length) groups.set(s.slug, g);
  }
  const videoGroups = [...groups.values()];
  const videoCount = videoGroups.reduce((n, g) => n + g.items.length, 0);
  // Every language this page shows videos or channels in.
  const videoLanguages = [...new Set([...exam.channels, ...videoGroups.flatMap((g) => g.items)].map((p) => p.language))];

  const questions: QuizQuestion[] = [];
  const maxPer = Math.max(...subjects.map((s) => s.questions.length), 0);
  for (let i = 0; i < maxPer; i++)
    for (const s of subjects) if (s.questions[i]) questions.push({ ...s.questions[i], subjectName: s.name });

  const paperCount = samplePaperFor(exam).reduce((n, x) => n + x.questions.length, 0);
  const officialPapers = officialPapersFor(exam);
  const otherResources = exam.resources.filter((r) => !officialPapers.some((o) => o.url === r.url));

  const sections = [
    { id: "overview", label: "Overview" },
    { id: "pattern", label: "Pattern" },
    { id: "syllabus", label: "Syllabus" },
    { id: "videos", label: "Videos", n: videoCount },
    { id: "notes", label: "Notes", n: subjects.length },
    ...(paperCount || officialPapers.length ? [{ id: "papers", label: "Sample papers" }] : []),
    { id: "material", label: "Free material", n: otherResources.length },
    ...(questions.length ? [{ id: "practice", label: "Practice" }] : []),
    { id: "community", label: "Community" },
  ];
  const facts = [
    { k: "Conducted by", v: exam.conductingBody },
    { k: "How often", v: exam.frequency },
    { k: "Mode", v: exam.mode },
    { k: "Education", v: exam.eligibility.education },
    { k: "Age", v: exam.eligibility.age },
    ...(exam.eligibility.other ? [{ k: "Also", v: exam.eligibility.other }] : []),
  ];

  return (
    <div className={`c-${color}`}>
      <Breadcrumb
        items={[
          { href: "/", label: "Home" },
          ...(cat ? [{ href: `/category/${cat.slug}/`, label: cat.short }] : []),
          { label: exam.name },
        ]}
      />
      <header className="hero p-6 md:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="tile size-11">
              <CategoryIcon name={cat?.icon ?? "book"} className="size-[22px]" />
            </span>
            <p className="label text-ink-2">
              <span className="num">#{exam.number}</span> · {cat?.name}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SaveButton slug={exam.slug} name={exam.name} />
            <DownloadButton file={downloadFor("guides", exam.slug)} label="Exam guide" name={`${exam.slug}-exam-guide.pdf`} />
            <a href={exam.officialSite} target="_blank" rel="noopener noreferrer" className="btn btn-dark">
              <T>Official site</T> <ExternalLink className="size-4" aria-hidden />
            </a>
          </div>
        </div>
        <h1 className="mt-5 text-4xl font-extrabold md:text-6xl">{exam.name}</h1>
        <p className="mt-2 text-lg font-semibold text-ink-2">{exam.fullName}</p>
        <ContentLanguageNote />
      </header>

      <nav
        aria-label="On this page"
        className="no-print sticky top-[var(--header)] z-10 -mx-4 mt-4 flex gap-2 overflow-x-auto border-b border-edge bg-paper/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8"
      >
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="chip">
            <T>{s.label}</T>
            {"n" in s && s.n ? <span className="num text-ink-3">{s.n}</span> : null}
          </a>
        ))}
      </nav>

      <div className="mt-10 space-y-14">
        <section aria-labelledby="overview">
          <SectionHeading id="overview" title="Overview" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="max-w-[65ch] text-[17px] text-ink-2">{exam.overview}</p>
              <h3 className="mt-7 mb-3 text-lg font-bold">Selection stages</h3>
              <ol className="space-y-2">
                {exam.stages.map((st, i) => (
                  <li key={st} className="flex items-start gap-3">
                    <span className="tile num mt-0.5 size-6 text-xs font-semibold">{i + 1}</span>
                    <span className="text-ink-2">{st}</span>
                  </li>
                ))}
              </ol>
            </div>
            <dl className="card divide-y divide-edge self-start">
              {facts.map((f) => (
                <div key={f.k} className="grid grid-cols-[110px_1fr] gap-3 px-4 py-3">
                  <dt className="label pt-0.5">{f.k}</dt>
                  <dd className="text-sm font-semibold">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="pattern">
          <SectionHeading id="pattern" title="Exam pattern" />
          <div className="card table-wrap">
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Stage / paper</th>
                  <th>Sections</th>
                  <th>Questions</th>
                  <th>Marks</th>
                  <th>Time</th>
                  <th>Negative marking</th>
                </tr>
              </thead>
              <tbody>
                {exam.pattern.map((p) => (
                  <tr key={p.name}>
                    <td className="font-bold">{p.name}</td>
                    <td className="min-w-[200px] text-ink-2">{p.sections}</td>
                    <td className="num">{p.questions ?? "—"}</td>
                    <td className="num">{p.marks ?? "—"}</td>
                    <td>{p.duration ?? "—"}</td>
                    <td className="text-ink-2">{p.negativeMarking ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[13px] text-ink-3">
            Checked {exam.lastVerified}. Patterns change between notifications, so confirm against the{" "}
            <a href={exam.officialSite} target="_blank" rel="noopener noreferrer" className="link">
              official notification
            </a>{" "}
            for your cycle.
          </p>
        </section>

        <section aria-labelledby="syllabus">
          <SectionHeading id="syllabus" title="Syllabus" />
          <div className="space-y-2">
            {exam.syllabus.map((b, i) => (
              <details key={b.section} className="card" open={i === 0}>
                <summary className="flex items-center gap-3 px-4 py-3.5">
                  <ArrowRight className="chev size-4 shrink-0" aria-hidden />
                  <span className="flex-1 text-[15px] font-bold">{b.section}</span>
                  <span className="num text-xs text-ink-3">{b.topics.length} topics</span>
                </summary>
                <div className="border-t border-edge px-4 py-4">
                  <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
                    {b.topics.map((t) => (
                      <li key={t} className="flex items-start gap-2 text-sm text-ink-2">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-ink-4" aria-hidden />
                        {t}
                      </li>
                    ))}
                  </ul>
                  {b.subject && getSubject(b.subject) && (
                    <Link href={`/subjects/${b.subject}/`} className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold hover:underline">
                      Notes and practice for {getSubject(b.subject)!.name} <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="videos">
          <SectionHeading id="videos" title="Video playlists by subject" count={videoCount} />
          <VideoLanguageNote available={videoLanguages} />
          {exam.channels.length > 0 && (
            <LangGroup languages={exam.channels.map((c) => c.language)}>
            <div className="mb-8">
              <h3 className="mb-3 text-lg font-bold">Best channels for {exam.name}</h3>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {exam.channels.map((c) => (
                  <LangOnly key={c.url} language={c.language}>
                  <li>
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="card press flex h-full items-start gap-3 p-4">
                      <span className="tile size-9 text-sm font-bold">{c.name[0]}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1 text-[15px] leading-tight font-bold">
                          <span className="truncate">{c.name}</span>
                          <ArrowUpRight className="size-3.5 shrink-0 text-ink-3" aria-hidden />
                        </span>
                        <span className="label mt-0.5 block">{c.language}</span>
                        <span className="mt-1.5 block text-[13px] leading-snug text-ink-2">{c.why}</span>
                      </span>
                    </a>
                  </li>
                  </LangOnly>
                ))}
              </ul>
            </div>
            </LangGroup>
          )}
          <div className="space-y-8">
            {videoGroups.map((g) => (
              <LangGroup key={g.name} languages={g.items.map((p) => p.language)}>
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <h3 className="text-lg font-bold">{g.name}</h3>
                  <span className="rule" />
                  {g.slug && (
                    <Link href={`/subjects/${g.slug}/#videos`} className="text-[13px] font-bold hover:underline">
                      More
                    </Link>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {g.items.map((p) => (
                    <LangOnly key={p.playlistId} language={p.language}>
                      <PlaylistCard playlist={p} color={g.slug ? subjectColor(g.slug) : color} />
                    </LangOnly>
                  ))}
                </div>
              </div>
              </LangGroup>
            ))}
          </div>
        </section>

        <section aria-labelledby="notes">
          <SectionHeading id="notes" title="Notes by subject" count={subjects.length} />
          {subjects.length === 0 ? (
            <p className="card p-6 text-ink-2">Subject notes for this exam are being added.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {subjects.map((s) => (
                <Link key={s.slug} href={`/subjects/${s.slug}/`} className={`c-${subjectColor(s.slug)} card press flex items-start gap-3 p-4`}>
                  <span className="tile size-9">
                    <SubjectIcon slug={s.slug} className="size-[18px]" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] leading-tight font-bold">{s.name}</span>
                    <span className="mt-1 block text-xs text-ink-3">
                      {s.topics.length} note topics · {s.questions.length} questions
                    </span>
                    <span className="mt-2 line-clamp-2 block text-[13px] leading-snug text-ink-2">
                      {s.topics.slice(0, 4).map((t) => t.name).join(", ")}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {(paperCount > 0 || officialPapers.length > 0) && (
          <section aria-labelledby="papers">
            <SectionHeading id="papers" title="Sample papers" />
            {paperCount > 0 && (
              <div className="hero mb-4 flex flex-wrap items-center justify-between gap-5 p-6 md:p-8">
                <div>
                  <p className="font-display text-2xl font-extrabold md:text-3xl">{exam.name} timed sample paper</p>
                  <p className="mt-2 text-ink-2">
                    {paperCount} questions across this exam’s subjects, with a timer, negative marking and every answer
                    explained.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <DownloadButton
                    file={downloadFor("papers", exam.slug)}
                    label="Download"
                    name={`${exam.slug}-sample-paper.pdf`}
                  />
                  <Link href={`/exams/${exam.slug}/sample-paper/`} className="btn btn-dark">
                    <T>Take the paper</T> <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            )}
            {officialPapers.length > 0 && (
              <>
                <h3 className="mt-6 mb-3 text-lg font-bold">Official and previous-year papers</h3>
                <ResourceList resources={officialPapers} />
              </>
            )}
          </section>
        )}

        {otherResources.length > 0 && (
          <section aria-labelledby="material">
            <SectionHeading id="material" title="Free material" count={otherResources.length} />
            <ResourceList resources={otherResources} />
          </section>
        )}

        {questions.length > 0 && (
          <section aria-labelledby="practice">
            <SectionHeading id="practice" title="Practice questions" />
            <p className="mb-4 max-w-2xl text-ink-2">
              A mixed set drawn from this exam’s subjects. You get the answer and the reason after each question.
            </p>
            <Quiz questions={questions} length={10} />
          </section>
        )}

        <section aria-labelledby="community">
          <SectionHeading id="community" title="Community and tips" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="card p-5">
              <h3 className="text-lg font-bold">What toppers and students advise</h3>
              <ul className="mt-3 space-y-2.5">
                {exam.tips.map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-[15px] text-ink-2">
                    <Check className="mt-1 size-4 shrink-0" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="card divide-y divide-edge self-start overflow-hidden">
              {exam.communities.map((c) => (
                <li key={c.url}>
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 px-4 py-3.5 hover:bg-hover">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-bold">{c.name}</span>
                      <span className="block text-[13px] text-ink-3">
                        {c.platform}
                        {c.note ? ` · ${c.note}` : ""}
                      </span>
                    </span>
                    <ArrowUpRight className="mt-1 size-4 shrink-0 text-ink-3" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {exam.studentPicks && (
            <div className="card mt-4 p-5">
              <h3 className="text-lg font-bold">Teachers and channels students recommend</h3>
              <p className="mt-1 text-[13px] text-ink-3">
                Names that come up again and again in student answers on Quora, read on {exam.studentPicks.checked}.
                Some answers are a few years old, so check the channel is still active. Each name opens a YouTube
                search.
              </p>
              <dl className="mt-4 space-y-3">
                {exam.studentPicks.groups.map((g) => (
                  <div key={g.subject} className="flex flex-wrap items-baseline gap-2">
                    <dt className="label w-full text-ink-2 sm:w-40">{g.subject}</dt>
                    <dd className="flex min-w-0 flex-1 flex-wrap gap-2">
                      {g.names.map((n) => (
                        <a
                          key={n}
                          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(n.split(",")[0])}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="chip h-auto max-w-full py-1 whitespace-normal"
                        >
                          {n}
                        </a>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[13px] text-ink-3">
                Read from:{" "}
                {exam.studentPicks.sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && " · "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">
                      {s.title}
                    </a>
                  </span>
                ))}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
