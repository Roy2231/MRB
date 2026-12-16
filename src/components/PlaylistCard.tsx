"use client";

import { useState } from "react";
import { ArrowUpRight, Play, X } from "lucide-react";
import type { Playlist } from "@/lib/types";
import { T } from "./Lang";

// The YouTube player loads only after a click, so pages stay fast and nothing is
// requested from YouTube until the student chooses to watch.
export default function PlaylistCard({ playlist, color }: { playlist: Playlist; color?: string }) {
  const [playing, setPlaying] = useState(false);
  const url = `https://www.youtube.com/playlist?list=${playlist.playlistId}`;
  return (
    <article className={`${color ? `c-${color}` : ""} card flex h-full flex-col overflow-hidden`}>
      {playing && (
        <div className="relative aspect-video border-b border-edge bg-black">
          <iframe
            className="absolute inset-0 size-full"
            src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlist.playlistId}&autoplay=1`}
            title={playlist.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      )}
      <div className="flex flex-1 gap-3 p-4">
        <button
          onClick={() => setPlaying(!playing)}
          className="tile stripes size-12 shrink-0 rounded-[10px] transition-transform hover:scale-105"
          aria-label={playing ? `Close player: ${playlist.title}` : `Play playlist here: ${playlist.title}`}
        >
          {playing ? <X className="size-5" aria-hidden /> : <Play className="size-5 translate-x-px fill-current" aria-hidden />}
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="line-clamp-2 text-[15px] leading-snug font-bold tracking-[-0.01em]">{playlist.title}</h3>
          <p className="mt-1 text-[13px] text-ink-3">
            <a href={playlist.channelUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-2 hover:underline">
              {playlist.channel}
            </a>{" "}
            · {playlist.language}
            {playlist.videoCount ? ` · ${playlist.videoCount} videos` : ""}
          </p>
          {playlist.note && <p className="mt-2 line-clamp-3 text-[13px] leading-snug text-ink-2">{playlist.note}</p>}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto flex items-center gap-1 pt-3 text-[13px] font-bold hover:underline"
          >
            <T>Open on YouTube</T> <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>
    </article>
  );
}
