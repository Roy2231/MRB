import type { Metadata } from "next";
import VideoBrowser, { type LibraryPlaylist } from "@/components/VideoBrowser";
import { getCategory, getExams, getSubject, getSubjects, subjectColor } from "@/lib/data";
import { T } from "@/components/Lang";

export const metadata: Metadata = {
  title: "Video library",
  description: "Every YouTube playlist on the site, filterable by subject and language.",
};

export default function VideosPage() {
  const seen = new Set<string>();
  const all: LibraryPlaylist[] = [];
  for (const s of getSubjects())
    for (const p of s.playlists) {
      if (seen.has(p.playlistId)) continue;
      seen.add(p.playlistId);
      all.push({ ...p, subject: s.slug, subjectName: s.name, color: subjectColor(s.slug) });
    }
  for (const e of getExams())
    for (const p of e.playlists) {
      if (seen.has(p.playlistId)) continue;
      seen.add(p.playlistId);
      const s = p.subject ? getSubject(p.subject) : undefined;
      all.push({
        ...p,
        subject: s?.slug,
        subjectName: s?.name ?? e.name,
        color: s ? subjectColor(s.slug) : (getCategory(e.category)?.color ?? "lilac"),
      });
    }
  return (
    <div>
      <h1 className="text-4xl font-extrabold md:text-5xl"><T>Video library</T></h1>
      <p className="mt-3 mb-8 max-w-2xl text-ink-2">
        Hand-picked YouTube playlists from the channels students recommend most. Play them here or open them on
        YouTube.
      </p>
      <VideoBrowser playlists={all} subjects={getSubjects().map((s) => ({ slug: s.slug, name: s.name }))} />
    </div>
  );
}
