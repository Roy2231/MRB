"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { ExamCard } from "./ui";
import type { ExamSummary } from "./Saved";

export default function ExamBrowser({
  exams,
  categories,
}: {
  exams: (ExamSummary & { category: string })[];
  categories: { slug: string; short: string; color: string }[];
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = exams.filter(
    (e) =>
      (!cat || e.category === cat) &&
      terms.every((t) => `${e.name} ${e.fullName} ${e.conductingBody}`.toLowerCase().includes(t)),
  );
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2.5 rounded-lg border border-edge-strong bg-surface px-3 sm:max-w-xs">
          <Search className="size-4 text-ink-3" aria-hidden />
          <span className="sr-only">Filter exams</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by name or body"
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-4"
          />
        </label>
        <button className="chip" aria-pressed={cat === ""} onClick={() => setCat("")}>
          All
        </button>
        {categories.map((c) => (
          <button key={c.slug} className="chip" aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)}>
            <span className={`c-${c.color} size-2.5 rounded-full bg-cat ring-1 ring-black/20`} />
            {c.short}
          </button>
        ))}
      </div>
      <p className="label mb-3" aria-live="polite">
        {shown.length} {shown.length === 1 ? "exam" : "exams"}
      </p>
      {shown.length === 0 ? (
        <p className="card p-8 text-center text-ink-2">No exam matches that filter. Clear the search or pick “All”.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((e) => (
            <ExamCard key={e.slug} exam={e} color={e.color} icon={e.icon} />
          ))}
        </div>
      )}
    </div>
  );
}
