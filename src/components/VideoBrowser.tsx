"use client";

import { useEffect, useState } from "react";
import { T, useVideoLanguage, VideoLanguageNote } from "./Lang";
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
  const langs = Array.from(new Set(playlists.map((p) => p.language))).sort();
  // Start on the student's own language when the library has videos in it.
  const mine = useVideoLanguage();
  useEffect(() => {
    if (mine !== "English" && playlists.some((p) => p.language === mine)) {
      setLang(mine);
      setLimit(PAGE);
    }
  }, [mine, playlists]);
  const shown = playlists.filter(
    (p) => (!subject || p.subject === subject) && (!lang || p.language === lang),
  );
  return (
    <div>
      <VideoLanguageNote available={langs} />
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
            <button className="chip" aria-pressed={lang === ""} onClick={() => setLang("")}>
              <T>Any</T>
            </button>
            {langs.map((l) => (
              <button key={l} className="chip" aria-pressed={lang === l} onClick={() => setLang(l)}>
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
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
