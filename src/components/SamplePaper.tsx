"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock, Flag, Printer, RotateCcw, X } from "lucide-react";
import type { Question } from "@/lib/types";

export interface Section {
  slug: string;
  name: string;
  questions: Question[];
}

const CORRECT = 1;
const WRONG = -0.25;
const SECONDS_PER_QUESTION = 45;
const letters = ["A", "B", "C", "D"];

function clock(s: number) {
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function SamplePaper({
  examName,
  examHref,
  sections,
}: {
  examName: string;
  examHref: string;
  sections: Section[];
}) {
  const flat = useMemo(
    () => sections.flatMap((s, si) => s.questions.map((q) => ({ ...q, si, section: s.name }))),
    [sections],
  );
  const total = flat.length;
  const duration = total * SECONDS_PER_QUESTION;
  const [phase, setPhase] = useState<"intro" | "test" | "result">("intro");
  const [answers, setAnswers] = useState<(number | null)[]>(() => flat.map(() => null));
  const [flags, setFlags] = useState<boolean[]>(() => flat.map(() => false));
  const [at, setAt] = useState(0);
  const [left, setLeft] = useState(duration);

  useEffect(() => {
    if (phase !== "test") return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase === "test" && left <= 0) setPhase("result");
  }, [left, phase]);

  function start() {
    setAnswers(flat.map(() => null));
    setFlags(flat.map(() => false));
    setAt(0);
    setLeft(duration);
    setPhase("test");
    window.scrollTo({ top: 0 });
  }
  function submit() {
    const open = answers.filter((a) => a === null).length;
    if (open && !window.confirm(`${open} question${open === 1 ? " is" : "s are"} unanswered. Submit the paper anyway?`)) return;
    setPhase("result");
    window.scrollTo({ top: 0 });
  }

  if (phase === "intro") {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="card p-6 md:p-8">
          <h2 className="text-2xl font-extrabold">Before you start</h2>
          <ul className="mt-4 space-y-3 text-ink-2">
            {[
              `${total} multiple-choice questions in ${sections.length} sections, ${Math.round(duration / 60)} minutes.`,
              `+${CORRECT} for a correct answer, ${WRONG} for a wrong one, 0 if left blank.`,
              "Move between questions freely and flag any you want to revisit.",
              "The paper submits itself when the time runs out.",
              "You get your score, a section-wise breakdown and every explanation at the end.",
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <Check className="mt-1 size-4 shrink-0 text-good" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-xl bg-surface-2 p-4 text-sm text-ink-2">
            This is a practice paper written for this site, in the style of {examName}. It is shorter than the real
            exam and its marking scheme is a common one, not necessarily this exam’s. For real papers use the official
            links.
          </p>
          <button onClick={start} className="btn btn-dark mt-6">
            Start the paper <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
        <div className="card self-start overflow-hidden">
          <p className="label bg-surface-2 px-5 py-3">Sections</p>
          <ul className="divide-y divide-edge">
            {sections.map((s) => (
              <li key={s.slug} className="flex items-center justify-between px-5 py-3">
                <span className="font-semibold">{s.name}</span>
                <span className="num text-sm text-ink-3">{s.questions.length} questions</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (phase === "result") {
    let right = 0;
    let wrong = 0;
    const per = sections.map((s) => ({ name: s.name, right: 0, wrong: 0, total: s.questions.length }));
    flat.forEach((q, i) => {
      if (answers[i] === null) return;
      if (answers[i] === q.answer) {
        right++;
        per[q.si].right++;
      } else {
        wrong++;
        per[q.si].wrong++;
      }
    });
    const score = right * CORRECT + wrong * WRONG;
    const pct = Math.max(0, Math.round((score / total) * 100));
    return (
      <div className="space-y-8">
        <div className="hero p-7 md:p-10">
          <p className="label">Your result · {examName} sample paper</p>
          <p className="font-display num mt-3 text-6xl font-extrabold md:text-7xl">
            {score % 1 ? score.toFixed(2) : score}
            <span className="text-ink-4"> / {total}</span>
          </p>
          <p className="mt-3 text-ink-2">
            {right} correct · {wrong} wrong · {total - right - wrong} unanswered · {pct}%
          </p>
          <div className="no-print mt-6 flex flex-wrap gap-3">
            <button onClick={start} className="btn btn-dark">
              <RotateCcw className="size-4" aria-hidden /> Retake
            </button>
            <button onClick={() => window.print()} className="btn">
              <Printer className="size-4" aria-hidden /> Print with answers
            </button>
            <Link href={examHref} className="btn">
              Back to {examName}
            </Link>
          </div>
        </div>
        <div className="card table-wrap">
          <table className="grid-table">
            <thead>
              <tr>
                <th>Section</th>
                <th>Correct</th>
                <th>Wrong</th>
                <th>Unanswered</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {per.map((s) => (
                <tr key={s.name}>
                  <td className="font-bold">{s.name}</td>
                  <td className="num">{s.right}</td>
                  <td className="num">{s.wrong}</td>
                  <td className="num">{s.total - s.right - s.wrong}</td>
                  <td className="num font-bold">
                    {s.right * CORRECT + s.wrong * WRONG} / {s.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h2 className="mb-4 text-2xl font-extrabold">Answers and explanations</h2>
          <ol className="space-y-3">
            {flat.map((q, i) => {
              const a = answers[i];
              const ok = a === q.answer;
              return (
                <li key={i} className="card p-5">
                  <p className="label">
                    Q{i + 1} · {q.section} ·{" "}
                    <span className={a === null ? "" : ok ? "text-good" : "text-bad"}>
                      {a === null ? "Not answered" : ok ? "Correct" : "Wrong"}
                    </span>
                  </p>
                  <p className="mt-2 font-bold">{q.q}</p>
                  <ul className="mt-3 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
                    {q.options.map((o, oi) => (
                      <li
                        key={oi}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                          oi === q.answer
                            ? "border-good bg-[var(--good-soft)] font-semibold"
                            : oi === a
                              ? "border-bad bg-[var(--bad-soft)]"
                              : "border-edge"
                        }`}
                      >
                        <span className="num text-ink-3">{letters[oi]}</span>
                        <span className="flex-1">{o}</span>
                        {oi === q.answer && <Check className="size-4 text-good" aria-label="Correct answer" />}
                        {oi === a && oi !== q.answer && <X className="size-4 text-bad" aria-label="Your answer" />}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-ink-2">{q.explanation}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  const q = flat[at];
  const answered = answers.filter((a) => a !== null).length;
  const low = left <= 60;
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
      <div>
        <div className="card sticky top-[calc(var(--header)+12px)] z-10 mb-4 flex items-center justify-between gap-3 px-5 py-3">
          <p className="text-sm font-semibold text-ink-2">
            <span className="num text-ink">{answered}</span> of <span className="num">{total}</span> answered
          </p>
          <p
            className={`num flex items-center gap-2 text-lg font-bold ${low ? "text-bad" : ""}`}
            role="timer"
            aria-label={`Time left ${clock(Math.max(left, 0))}`}
          >
            <Clock className="size-4" aria-hidden /> {clock(Math.max(left, 0))}
          </p>
          <button onClick={submit} className="btn btn-dark min-h-9 px-4">
            Submit
          </button>
        </div>
        <div className="card p-5 md:p-7">
          <p className="label">
            Question {at + 1} of {total} · {q.section}
          </p>
          <p className="mt-3 text-lg leading-snug font-bold">{q.q}</p>
          <ul className="mt-5 grid gap-2.5">
            {q.options.map((o, oi) => {
              const on = answers[at] === oi;
              return (
                <li key={oi}>
                  <button
                    onClick={() => setAnswers(answers.map((a, i) => (i === at ? (on ? null : oi) : a)))}
                    aria-pressed={on}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left font-semibold ${
                      on ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]" : "border-edge-strong hover:bg-surface-2"
                    }`}
                  >
                    <span
                      className={`num grid size-7 shrink-0 place-items-center rounded-full text-xs ${
                        on ? "bg-accent text-[var(--accent-ink)]" : "border border-edge-strong"
                      }`}
                    >
                      {letters[oi]}
                    </span>
                    {o}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setFlags(flags.map((f, i) => (i === at ? !f : f)))}
              aria-pressed={flags[at]}
              className="chip"
            >
              <Flag className="size-3.5" aria-hidden /> {flags[at] ? "Flagged" : "Flag for review"}
            </button>
            <div className="flex gap-2">
              <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>
                <ArrowLeft className="size-4" aria-hidden /> Previous
              </button>
              {at + 1 < total ? (
                <button className="btn btn-dark" onClick={() => setAt(at + 1)}>
                  Next <ArrowRight className="size-4" aria-hidden />
                </button>
              ) : (
                <button className="btn btn-dark" onClick={submit}>
                  Submit paper
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <aside className="card self-start p-5" aria-label="Question palette">
        {sections.map((s, si) => {
          const first = flat.findIndex((f) => f.si === si);
          return (
            <div key={s.slug} className="mb-5 last:mb-0">
              <p className="label mb-2">{s.name}</p>
              <div className="grid grid-cols-6 gap-1.5">
                {s.questions.map((_, k) => {
                  const i = first + k;
                  const cls =
                    i === at
                      ? "bg-accent text-[var(--accent-ink)] border-accent"
                      : flags[i]
                        ? "bg-[var(--lemon)] text-[#1d1a15] border-transparent"
                        : answers[i] !== null
                          ? "bg-[var(--good-soft)] border-good"
                          : "border-edge-strong hover:bg-surface-2";
                  return (
                    <button
                      key={i}
                      onClick={() => setAt(i)}
                      aria-label={`Question ${i + 1}${answers[i] !== null ? ", answered" : ""}${flags[i] ? ", flagged" : ""}`}
                      aria-current={i === at ? "true" : undefined}
                      className={`num grid aspect-square place-items-center rounded-lg border text-xs font-bold ${cls}`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        <p className="mt-4 border-t border-edge pt-3 text-xs text-ink-3">Green: answered · Yellow: flagged</p>
      </aside>
    </div>
  );
}
