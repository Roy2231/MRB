"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Download, FileText, X } from "lucide-react";

// The files a reader has downloaded are remembered in this browser only (localStorage), like
// saved exams. There are no accounts, so the list belongs to the device and browser.
const KEY = "downloaded-files";
export interface DownloadedFile {
  href: string;
  /** When it was downloaded, as a timestamp. */
  at: number;
}
const listeners = new Set<() => void>();
let snapshot: DownloadedFile[] = [];
const empty: DownloadedFile[] = [];

function read(): DownloadedFile[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((d) => d && typeof d.href === "string") : [];
  } catch {
    return [];
  }
}
function write(next: DownloadedFile[]) {
  snapshot = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useDownloads() {
  const files = useSyncExternalStore(subscribe, () => snapshot, () => empty);
  useEffect(() => {
    const now = read();
    if (JSON.stringify(now) !== JSON.stringify(snapshot)) write(now);
  }, []);
  return {
    files,
    remove: (href: string) => write(snapshot.filter((d) => d.href !== href)),
    clear: () => write([]),
  };
}

/** Marks every download link on the page that this reader has already downloaded. */
function mark(files: DownloadedFile[]) {
  const have = new Set(files.map((d) => d.href));
  document.querySelectorAll<HTMLAnchorElement>('a[download][href^="/downloads/"]').forEach((a) => {
    const href = a.getAttribute("href")!;
    if (have.has(href)) a.dataset.downloaded = "";
    else delete a.dataset.downloaded;
  });
}

/**
 * Mounted once for the whole site. Records a file when its download link is pressed and keeps
 * the "downloaded" tick on links in step with the list, including after moving between pages.
 */
export function DownloadTracker() {
  const { files } = useDownloads();
  const pathname = usePathname();
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[download][href^="/downloads/"]');
      const href = a?.getAttribute("href");
      if (!href) return;
      write([{ href, at: Date.now() }, ...read().filter((d) => d.href !== href)]);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  useEffect(() => {
    mark(files);
    // Pages can add links after the first paint (filters, "show more"), so mark again shortly after.
    const t = setTimeout(() => mark(files), 400);
    return () => clearTimeout(t);
  }, [files, pathname]);
  return null;
}

/** The reader's own list of downloaded files, newest first. `titles` maps a file path to its name. */
export function MyDownloads({
  titles,
  hideWhenEmpty,
  heading,
}: {
  titles: Record<string, string>;
  hideWhenEmpty?: boolean;
  /** Optional heading, shown only when there is something to list. */
  heading?: string;
}) {
  const { files, remove, clear } = useDownloads();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const mine = files.filter((d) => titles[d.href]);

  if (!ready || mine.length === 0) {
    if (hideWhenEmpty) return null;
    return (
      <div className="stripes rounded-[18px] border border-dashed border-edge-strong p-6 md:p-8">
        <Download className="size-5" aria-hidden />
        <p className="mt-3 text-[17px] font-bold">No downloads yet</p>
        <p className="mt-1 max-w-md text-sm text-ink-2">
          Files you download from this site are listed here so you can find them again. The list is stored in this
          browser only.
        </p>
      </div>
    );
  }
  return (
    <div className={heading ? "mb-12" : undefined}>
      {heading && <h2 className="mb-4 text-2xl font-extrabold">{heading}</h2>}
      <ul className="card divide-y divide-edge overflow-hidden">
        {mine.map((d) => (
          <li key={d.href} className="flex flex-wrap items-center gap-3 p-3.5 ps-4">
            <FileText className="size-5 shrink-0 text-ink-3" aria-hidden />
            <div className="min-w-[150px] flex-1">
              <p className="font-bold leading-snug">{titles[d.href]}</p>
              <p className="text-[13px] text-ink-3">
                Downloaded {new Date(d.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
            <a href={d.href} download className="btn min-h-9 shrink-0 px-3.5 text-[13px]">
              <Download className="size-4" aria-hidden />
              Download again
            </a>
            <button
              onClick={() => remove(d.href)}
              className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-3 hover:bg-surface-2 hover:text-ink"
              aria-label={`Remove ${titles[d.href]} from this list`}
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <button onClick={clear} className="mt-3 text-[13px] font-bold text-ink-3 hover:text-ink hover:underline">
        Clear this list
      </button>
    </div>
  );
}
