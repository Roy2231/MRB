"use client";

import { useMemo, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import type { Question } from "@/lib/types";

export interface QuizQuestion extends Question {
  subjectName?: string;
}

function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Quiz({ questions, length = 10 }: { questions: QuizQuestion[]; length?: number }) {
  // Start in the given order so server and browser render the same thing; shuffle on restart.
  const [set, setSet] = useState(() => questions.slice(0, length));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const total = set.length;
  const q = set[index];
  const letters = useMemo(() => ["A", "B", "C", "D"], []);

  if (!total) return null;

  function restart() {
    setSet(shuffled(questions).slice(0, length));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }

  if (done) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="card p-6 text-center md:p-10">
        <p className="label">Your score</p>
        <p className="display mt-2 text-6xl font-semibold">
          {score}
          <span className="text-ink-4">/{total}</span>
        </p>
        <p className="mt-3 text-ink-2">
          {pct >= 80
            ? "Strong. Move on to a full-length past paper."
            : pct >= 50
              ? "Decent. Revise the notes for the questions you missed, then try again."
              : "Go through the notes for this subject first, then come back."}
        </p>
        <button onClick={restart} className="btn btn-dark mt-6">
          <RotateCcw className="size-4" aria-hidden /> Try a new set
        </button>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-edge px-4 py-3 md:px-6">
        <p className="label">
          Question <span className="num text-ink">{index + 1}</span> of <span className="num">{total}</span>
          {q.subjectName ? ` · ${q.subjectName}` : ""} · {q.topic}
        </p>
        <p className="label">
          Score <span className="num text-ink">{score}</span>
        </p>
      </div>
      <div className="h-1 bg-surface-2" aria-hidden>
        <div className="h-full bg-cat transition-[width]" style={{ width: `${(index / total) * 100}%` }} />
      </div>
      <div className="p-4 md:p-6">
        <p className="text-[17px] leading-snug font-bold md:text-lg">{q.q}</p>
        <ul className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
          {q.options.map((opt, i) => {
            const answered = picked !== null;
            const correct = i === q.answer;
            const chosen = i === picked;
            let state = "border-edge-strong bg-surface hover:bg-surface-2";
            if (answered && correct) state = "border-good bg-[var(--good-soft)]";
            else if (answered && chosen) state = "border-bad bg-[var(--bad-soft)]";
            else if (answered) state = "border-edge bg-surface opacity-60";
            return (
              <li key={i}>
                <button
                  disabled={answered}
                  onClick={() => {
                    setPicked(i);
                    if (correct) setScore((s) => s + 1);
                  }}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-[15px] font-semibold ${state}`}
                >
                  <span className="num grid size-6 shrink-0 place-items-center rounded-md border border-edge-strong text-xs">
                    {letters[i]}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {answered && correct && <Check className="size-4 text-good" aria-label="Correct answer" />}
                  {answered && chosen && !correct && <X className="size-4 text-bad" aria-label="Your answer, incorrect" />}
                </button>
              </li>
            );
          })}
        </ul>
        <div aria-live="polite">
          {picked !== null && (
            <div className="mt-4 rounded-lg border border-edge bg-surface-2 p-4">
              <p className="text-sm font-bold">{picked === q.answer ? "Correct." : `Not quite. The answer is ${letters[q.answer]}.`}</p>
              <p className="mt-1 text-sm text-ink-2">{q.explanation}</p>
            </div>
          )}
        </div>
        <div className="mt-5 flex justify-end">
          <button
            className="btn btn-dark"
            disabled={picked === null}
            onClick={() => {
              if (index + 1 >= total) setDone(true);
              else {
                setIndex(index + 1);
                setPicked(null);
              }
            }}
          >
            {index + 1 >= total ? "See score" : "Next question"}
          </button>
        </div>
      </div>
    </div>
  );
}
