import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, FileText, Globe, GraduationCap, ListChecks, BookOpen, ScrollText, NotebookPen } from "lucide-react";
import type { Resource, ResourceType } from "@/lib/types";
import { CategoryIcon, SubjectIcon } from "./icons";
import { T } from "./Lang";

export function SectionHeading({
  id,
  title,
  count,
  href,
  hrefLabel,
}: {
  id?: string;
  title: string;
  count?: number;
  href?: string;
  hrefLabel?: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-4">
      <h2 id={id} className="text-[22px] font-extrabold md:text-2xl">
        <T>{title}</T>
        {count !== undefined && <span className="num ms-2 text-base font-normal text-ink-3">{count}</span>}
      </h2>
      <span className="rule max-sm:hidden" />
      {href && (
        <Link href={href} className="flex items-center gap-1 text-[13px] font-bold hover:underline">
          {hrefLabel} <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}

export function ExamCard({
  exam,
  color,
  icon,
}: {
  exam: { slug: string; number: number; name: string; fullName: string; conductingBody: string };
  color: string;
  icon: string;
}) {
  return (
    <Link
      href={`/exams/${exam.slug}/`}
      className={`c-${color} card press group flex min-h-[132px] flex-col p-4`}
    >
      <div className="flex items-center justify-between">
        <span className="tile size-8">
          <CategoryIcon name={icon} className="size-4" />
        </span>
        <span className="num text-xs text-ink-4">{String(exam.number).padStart(2, "0")}</span>
      </div>
      <h3 className="mt-3 text-[17px] font-bold">{exam.name}</h3>
      <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-3">{exam.fullName}</p>
      <p className="mt-auto flex items-center justify-between pt-3 text-xs font-semibold text-ink-2">
        <span className="truncate">{exam.conductingBody}</span>
        <ArrowRight className="size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
      </p>
    </Link>
  );
}

export function SubjectCard({
  subject,
  color,
}: {
  subject: { slug: string; name: string; notes: number; playlists: number; questions: number };
  color: string;
}) {
  return (
    <Link href={`/subjects/${subject.slug}/`} className={`c-${color} card press flex items-center gap-4 p-4`}>
      <span className="tile size-11">
        <SubjectIcon slug={subject.slug} className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] leading-tight font-bold">{subject.name}</span>
        <span className="mt-1 block text-xs text-ink-3">
          {subject.notes} note topics · {subject.playlists} playlists · {subject.questions} questions
        </span>
      </span>
    </Link>
  );
}

const typeMeta: Record<ResourceType, { label: string; icon: typeof Globe }> = {
  official: { label: "Official", icon: Globe },
  syllabus: { label: "Syllabus", icon: ListChecks },
  "previous-papers": { label: "Past papers", icon: ScrollText },
  book: { label: "Free book", icon: BookOpen },
  pdf: { label: "PDF", icon: FileText },
  notes: { label: "Notes", icon: NotebookPen },
  course: { label: "Free course", icon: GraduationCap },
  "mock-test": { label: "Mock test", icon: ListChecks },
  website: { label: "Website", icon: Globe },
};

export function ResourceList({ resources }: { resources: Resource[] }) {
  return (
    <ul className="card divide-y divide-edge overflow-hidden">
      {resources.map((r) => {
        const m = typeMeta[r.type] ?? typeMeta.website;
        return (
          <li key={r.url + r.title}>
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 px-4 py-3.5 hover:bg-hover"
            >
              <span className="tile mt-0.5 size-8">
                <m.icon className="size-[18px]" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-snug font-bold group-hover:underline">{r.title}</span>
                <span className="mt-0.5 block text-[13px] text-ink-3">
                  <span className="font-semibold text-ink-2">{r.source}</span> · {m.label}
                  {r.note ? ` · ${r.note}` : ""}
                </span>
              </span>
              <ArrowUpRight className="mt-1 size-4 shrink-0 text-ink-3" aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-ink-3">
      {items.map((it, i) => (
        <span key={it.label} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden>/</span>}
          {it.href ? (
            <Link href={it.href} className="hover:text-ink hover:underline">
              {it.label}
            </Link>
          ) : (
            <span className="text-ink-2">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/** Link that saves a PDF from /downloads to the user's device. */
export function DownloadButton({
  file,
  label,
  name,
  className = "btn",
}: {
  file: { href: string; size: string } | null;
  label: string;
  /** File name the browser saves it as. */
  name: string;
  className?: string;
}) {
  if (!file) return null;
  return (
    <a href={file.href} download={name} className={`${className} no-print`}>
      <Download className="size-4" aria-hidden />
      <T>{label}</T>
      <span className="num text-[11px] opacity-70">PDF · {file.size}</span>
    </a>
  );
}
