"use client";

import { useState } from "react";
import { T, useShows, VideoLanguageNote } from "./Lang";
import type { Playlist } from "@/lib/types";
import PlaylistCard from "./PlaylistCard";

export interface LibraryPlaylist extends Playlist {
  subjectName: string;
  color: string;
}

const PAGE = 18;

export default function VideoBrowser({
  playlists,
  subjects,
}: {
  playlists: LibraryPlaylist[];
  subjects: { slug: string; name: string }[];
}) {
  const [subject, setSubject] = useState("");
  const [lang, setLang] = useState("");
  const [limit, setLimit] = useState(PAGE);
  // Only videos this reader should see: see useShows for the rule.
  const shows = useShows();
  const visible = playlists.filter((p) => shows(p.language));
  const langs = Array.from(new Set(visible.map((p) => p.language))).sort();
  const picked = (langs as string[]).includes(lang) ? lang : "";
  const shown = visible.filter((p) => (!subject || p.subject === subject) && (!picked || p.language === picked));
  return (
    <div>
      <VideoLanguageNote available={Array.from(new Set(playlists.map((p) => p.language)))} />
      <div className="mb-5 grid gap-3 sm:flex sm:flex-wrap sm:items-end">
        <label className="grid gap-1">
          <span className="label"><T>Subject</T></span>
          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setLimit(PAGE);
            }}
            className="h-10 rounded-lg border border-edge-strong bg-surface px-3 text-sm font-semibold"
          >
            <option value="">All subjects</option>
            {subjects.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <div className="grid gap-1">
          <span className="label"><T>Language</T></span>
          <div className="flex flex-wrap gap-2">
            <button className="chip" aria-pressed={picked === ""} onClick={() => setLang("")}>
              <T>Any</T>
            </button>
            {langs.map((l) => (
              <button key={l} className="chip" aria-pressed={picked === l} onClick={() => setLang(l)}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <p className="label sm:ms-auto" aria-live="polite">
          {shown.length} <T>playlists</T>
        </p>
      </div>
      {shown.length === 0 ? (
        <p className="card p-8 text-center text-ink-2">No playlists match. Try another subject or language.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.slice(0, limit).map((p) => (
            <div key={p.playlistId} className="flex flex-col">
              <p className="label mb-1.5">{p.subjectName}</p>
              {/* The card fills what is left under the label, so it never spills onto the next row. */}
              <div className="min-h-0 flex-1">
                <PlaylistCard playlist={p} color={p.color} />
              </div>
            </div>
          ))}
        </div>
      )}
      {shown.length > limit && (
        <div className="mt-6 text-center">
          <button className="btn" onClick={() => setLimit(limit + PAGE)}>
            <T>Show more playlists</T>
          </button>
        </div>
      )}
    </div>
  );
}
