"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Star } from "lucide-react";
import { ExamCard } from "./ui";
import { T } from "./Lang";

// Saved exams are kept in this browser only (localStorage); there are no accounts.
const KEY = "saved-exams";
const listeners = new Set<() => void>();

function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}
let snapshot: string[] = [];
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function write(next: string[]) {
  snapshot = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}
const empty: string[] = [];

export function useSaved() {
  const saved = useSyncExternalStore(subscribe, () => snapshot, () => empty);
  useEffect(() => {
    const now = read();
    if (now.join() !== snapshot.join()) write(now);
  }, []);
  return {
    saved,
    toggle: (slug: string) =>
      write(snapshot.includes(slug) ? snapshot.filter((s) => s !== slug) : [...snapshot, slug]),
  };
}

export function SaveButton({ slug, name }: { slug: string; name: string }) {
  const { saved, toggle } = useSaved();
  const on = saved.includes(slug);
  return (
    <button onClick={() => toggle(slug)} aria-pressed={on} className="btn" aria-label={`${on ? "Remove" : "Save"} ${name}`}>
      <Star className={`size-4 ${on ? "fill-[var(--lemon)]" : ""}`} aria-hidden />
      <T>{on ? "Saved" : "Save exam"}</T>
    </button>
  );
}

export interface ExamSummary {
  slug: string;
  number: number;
  name: string;
  fullName: string;
  conductingBody: string;
  color: string;
  icon: string;
}

export function SavedExams({ exams, compact }: { exams: ExamSummary[]; compact?: boolean }) {
  const { saved } = useSaved();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const mine = exams.filter((e) => saved.includes(e.slug));

  if (!ready || mine.length === 0) {
    return (
      <div className="stripes rounded-[18px] border border-dashed border-edge-strong p-6 md:p-8">
        <Star className="size-5" aria-hidden />
        <p className="mt-3 text-[17px] font-bold">No saved exams yet</p>
        <p className="mt-1 max-w-md text-sm text-ink-2">
          Press “Save exam” on any exam page to keep it here. Saved exams are stored in this browser only.
        </p>
        {!compact && (
          <Link href="/exams/" className="btn btn-dark mt-5">
            Browse exams
          </Link>
        )}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {mine.map((e) => (
        <ExamCard key={e.slug} exam={e} color={e.color} icon={e.icon} />
      ))}
    </div>
  );
}
