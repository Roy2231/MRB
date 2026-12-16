import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SubjectIcon } from "@/components/icons";
import PlaylistCard from "@/components/PlaylistCard";
import { LangOnly, VideoLanguageNote } from "@/components/Lang";
import Quiz from "@/components/Quiz";
import { Breadcrumb, DownloadButton, ResourceList, SectionHeading } from "@/components/ui";
import { downloadFor, examsUsing, getSubject, getSubjects, subjectColor } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getSubjects().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getSubject((await params).slug);
  if (!s) return {};
  return {
    title: `${s.name}: notes, playlists and practice questions`,
    description: s.description,
  };
}

export default async function SubjectPage({ params }: Props) {
  const s = getSubject((await params).slug);
  if (!s) notFound();
  const color = subjectColor(s.slug);
  const exams = examsUsing(s.slug);
  const sections = [
    { id: "notes", label: "Notes", n: s.topics.length },
    { id: "videos", label: "Videos", n: s.playlists.length },
    { id: "material", label: "Free material", n: s.resources.length },
    { id: "practice", label: "Practice", n: s.questions.length },
  ].filter((x) => x.n > 0);
  return (
    <div className={`c-${color}`}>
      <Breadcrumb
        items={[
          { href: "/", label: "Home" },
          { href: "/subjects/", label: "Subjects" },
          { label: s.name },
        ]}
      />
      <header className="hero p-6 md:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <span className="tile size-11">
            <SubjectIcon slug={s.slug} className="size-[22px]" />
          </span>
          <DownloadButton
            file={downloadFor("notes", s.slug)}
            label="Download notes"
            name={`${s.slug}-notes.pdf`}
            className="btn btn-dark"
          />
        </div>
        <h1 className="mt-5 text-4xl font-extrabold md:text-6xl">{s.name}</h1>
        <p className="mt-3 max-w-2xl text-[17px] text-ink-2">{s.description}</p>
        {exams.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="label text-ink-2">Asked in</span>
            {exams.map((e) => (
              <Link key={e.slug} href={`/exams/${e.slug}/`} className="chip">
                {e.name}
              </Link>
            ))}
          </div>
        )}
      </header>

      <nav
        aria-label="On this page"
        className="no-print sticky top-[var(--header)] z-10 -mx-4 mt-4 flex gap-2 overflow-x-auto border-b border-edge bg-paper/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8"
      >
        {sections.map((x) => (
          <a key={x.id} href={`#${x.id}`} className="chip">
            {x.label} <span className="num text-ink-3">{x.n}</span>
          </a>
        ))}
      </nav>

      <div className="mt-10 space-y-14">
        <section aria-labelledby="notes">
          <SectionHeading
            id="notes"
            title="Revision notes"
            count={s.topics.length}
          />
          <div className="space-y-2">
            {s.topics.map((t, i) => (
              <details key={t.name} className="card" open={i === 0}>
                <summary className="flex items-center gap-3 px-4 py-3.5">
                  <ArrowRight className="chev size-4 shrink-0" aria-hidden />
                  <span className="tile num size-6 text-[11px] font-semibold">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-[15px] font-bold">
                    {t.name}
                  </span>
                </summary>
                <ul className="space-y-2 border-t border-edge px-4 py-4 ps-[52px]">
                  {t.points.map((p) => (
                    <li
                      key={p}
                      className="list-disc text-[15px] text-ink-2 marker:text-ink-4"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>

        {s.playlists.length > 0 && (
          <section aria-labelledby="videos">
            <SectionHeading
              id="videos"
              title="Video playlists"
              count={s.playlists.length}
            />
            <VideoLanguageNote available={[...new Set(s.playlists.map((p) => p.language))]} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {s.playlists.map((p) => (
                <LangOnly key={p.playlistId} language={p.language}>
                  <PlaylistCard playlist={p} />
                </LangOnly>
              ))}
            </div>
          </section>
        )}

        {s.resources.length > 0 && (
          <section aria-labelledby="material">
            <SectionHeading
              id="material"
              title="Free books and material"
              count={s.resources.length}
            />
            <ResourceList resources={s.resources} />
          </section>
        )}

        {s.questions.length > 0 && (
          <section aria-labelledby="practice">
            <SectionHeading
              id="practice"
              title="Practice questions"
              count={s.questions.length}
            />
            <Quiz questions={s.questions} length={s.questions.length} />
          </section>
        )}
      </div>
    </div>
  );
}
