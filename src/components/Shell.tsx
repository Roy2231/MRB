"use client";

import { DownloadTracker } from "./Downloads";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, ChevronRight, Download, FileText, HeartHandshake, Home, Info, LayoutGrid, Menu, Moon, PlayCircle, Search, Star, Sun, X,
} from "lucide-react";
import { CategoryIcon } from "./icons";
import { site } from "@/lib/site";
import { LangProvider, LanguageToggle, T } from "./Lang";

export interface NavCategory {
  slug: string;
  short: string;
  name: string;
  color: string;
  icon: string;
  exams: { slug: string; name: string }[];
}
export interface SearchItem {
  href: string;
  title: string;
  sub: string;
  kind: "Exam" | "Subject" | "Category";
  color: string;
  keywords: string;
}

const mainNav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/exams/", label: "All exams", icon: LayoutGrid },
  { href: "/subjects/", label: "Subjects & notes", icon: BookOpen },
  { href: "/videos/", label: "Video library", icon: PlayCircle },
  { href: "/sample-papers/", label: "Sample papers", icon: FileText },
  { href: "/downloads/", label: "Downloads", icon: Download },
  { href: "/saved/", label: "Saved", icon: Star },
  { href: "/contribute/", label: "Share a resource", icon: HeartHandshake },
  { href: "/about/", label: "About & sources", icon: Info },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${site.name} home`}>
      {/* The left side of Ramanujan's 1914 series for 1/π. */}
      <span
        aria-hidden
        className="grid h-8 min-w-9 place-items-center rounded-lg bg-accent px-1.5 font-display text-[15px] font-extrabold leading-none text-accent-ink"
      >
        <span>
          1<span className="mx-px opacity-70">/</span>π
        </span>
      </span>
      <span className="font-display text-[18px] font-extrabold tracking-tight">{site.name}</span>
    </Link>
  );
}

function SearchDialog({ items, onClose }: { items: SearchItem[]; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return items.filter((i) => i.kind !== "Subject").slice(0, 8);
    return items
      .filter((i) => terms.every((t) => i.keywords.includes(t)))
      .slice(0, 12);
  }, [q, items]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function go(href: string) {
    router.push(href);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="card w-full max-w-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-edge px-4">
          <Search className="size-4 text-ink-3" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && results[active]) {
                go(results[active].href);
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            placeholder="Search exams and subjects, e.g. SSC CGL, reasoning"
            className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-4"
            aria-label="Search exams and subjects"
          />
          <button onClick={onClose} className="kbd" aria-label="Close search">
            Esc
          </button>
        </div>
        <ul className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-ink-3">
              Nothing matches “{q}”. Try the exam’s short name.
            </li>
          )}
          {results.map((r, i) => (
            <li key={r.href}>
              <button
                onClick={() => go(r.href)}
                onMouseEnter={() => setActive(i)}
                className={`c-${r.color} flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${
                  i === active ? "bg-hover" : ""
                }`}
              >
                <span className="tile size-7 text-[10px] font-bold">{r.kind[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{r.title}</span>
                  <span className="block truncate text-xs text-ink-3">{r.sub}</span>
                </span>
                <span className="label">{r.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Sidebar({
  nav,
  pathname,
  onSearch,
  onNavigate,
}: {
  nav: NavCategory[];
  pathname: string;
  onSearch: () => void;
  onNavigate?: () => void;
}) {
  const currentExam = pathname.startsWith("/exams/") ? pathname.split("/")[2] : "";
  const currentCat =
    (pathname.startsWith("/category/") && pathname.split("/")[2]) ||
    nav.find((c) => c.exams.some((e) => e.slug === currentExam))?.slug ||
    "";
  const [open, setOpen] = useState<string>(currentCat);
  useEffect(() => setOpen(currentCat), [currentCat]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[var(--header)] shrink-0 items-center px-4">
        <Logo />
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-6">
        <button
          onClick={onSearch}
          className="mb-3 flex h-10 w-full items-center gap-2.5 rounded-lg border border-edge bg-surface px-3 text-sm font-semibold text-ink-2 shadow-[var(--sh-sm)] hover:bg-surface-2"
        >
          <Search className="size-4" aria-hidden />
          <span className="flex-1 text-left"><T>Search</T></span>
          <span className="kbd max-md:hidden">Ctrl K</span>
        </button>
        <nav aria-label="Main">
          <ul className="space-y-0.5">
            {mainNav.map((n) => {
              const on = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    onClick={onNavigate}
                    aria-current={on ? "page" : undefined}
                    className={`flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm font-bold ${
                      on ? "bg-ink text-paper" : "hover:bg-hover"
                    }`}
                  >
                    <n.icon className="size-[17px]" aria-hidden strokeWidth={2.2} />
                    <T>{n.label}</T>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="label mt-6 mb-2 px-3"><T>Exams</T></p>
        <nav aria-label="Exam categories">
          <ul className="space-y-0.5">
            {nav.map((c) => {
              const isOpen = open === c.slug;
              const onCat = currentCat === c.slug;
              return (
                <li key={c.slug} className={`c-${c.color}`}>
                  <div
                    className={`flex items-center rounded-lg ${
                      onCat ? "tint border border-edge-strong" : "border border-transparent hover:bg-hover"
                    }`}
                  >
                    <Link
                      href={`/category/${c.slug}/`}
                      onClick={onNavigate}
                      className="flex h-9 min-w-0 flex-1 items-center gap-2.5 ps-2.5 text-sm font-bold"
                    >
                      <span className="tile size-[22px] rounded-md">
                        <CategoryIcon name={c.icon} className="size-3.5" />
                      </span>
                      <span className="truncate"><T>{c.short}</T></span>
                    </Link>
                    <span className="num text-[11px] text-ink-3">{c.exams.length}</span>
                    <button
                      onClick={() => setOpen(isOpen ? "" : c.slug)}
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? "Hide" : "Show"} ${c.name} exams`}
                      className="grid size-9 place-items-center"
                    >
                      <ChevronRight
                        className={`size-4 transition-transform ${isOpen ? "rotate-90" : ""}`}
                        aria-hidden
                      />
                    </button>
                  </div>
                  {isOpen && (
                    <ul className="my-1 ms-[21px] border-s border-edge ps-3">
                      {c.exams.map((e) => (
                        <li key={e.slug}>
                          <Link
                            href={`/exams/${e.slug}/`}
                            onClick={onNavigate}
                            aria-current={currentExam === e.slug ? "page" : undefined}
                            className={`block truncate rounded-md px-2 py-1.5 text-[13px] font-semibold ${
                              currentExam === e.slug ? "bg-hover text-ink" : "text-ink-2 hover:text-ink"
                            }`}
                          >
                            {e.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <SidebarFooter onNavigate={onNavigate} />
    </div>
  );
}

function SidebarFooter({ onNavigate }: { onNavigate?: () => void }) {
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(site.email)}&su=${encodeURIComponent(`${site.name}: `)}`;
  const icon = "grid size-9 place-items-center rounded-lg border border-edge bg-surface text-ink-2 hover:bg-hover hover:text-ink";
  return (
    <div className="shrink-0 border-t border-edge px-4 py-3">
      {(site.linkedin || site.x) && (
        <div className="mb-2.5 flex gap-2">
          {site.linkedin && (
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer me" aria-label="LinkedIn profile" className={icon}>
              <svg viewBox="0 0 24 24" className="size-[17px]" fill="currentColor" aria-hidden>
                <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-1.79 3.62-1.79 3.87 0 4.5 2.3 4.5 5.3V21h-4v-5.4c0-1.3-.03-2.96-1.9-2.96s-2.1 1.36-2.1 2.86V21h-4V9.75Z" />
              </svg>
            </a>
          )}
          {site.x && (
            <a href={site.x} target="_blank" rel="noopener noreferrer me" aria-label="X profile" className={icon}>
              <svg viewBox="0 0 24 24" className="size-[15px]" fill="currentColor" aria-hidden>
                <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
              </svg>
            </a>
          )}
        </div>
      )}
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] font-semibold text-ink-3">
        {site.email && (
          <a href={gmail} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
            <T>Contact</T>
          </a>
        )}
        <Link href="/contribute/" onClick={onNavigate} className="hover:text-ink">
          <T>Share a resource</T>
        </Link>
        <Link href="/about/" onClick={onNavigate} className="hover:text-ink">
          <T>About</T>
        </Link>
      </p>
    </div>
  );
}

export default function Shell({
  nav,
  search,
  children,
}: {
  nav: NavCategory[];
  search: SearchItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [searching, setSearching] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setDrawer(false), [pathname]);

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setDark(!dark);
  }

  return (
    <LangProvider>
      <DownloadTracker />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <aside className="no-print fixed inset-y-0 start-0 z-30 w-[var(--sidebar)] border-e border-edge bg-paper-2 max-lg:hidden">
        <Sidebar nav={nav} pathname={pathname} onSearch={() => setSearching(true)} />
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 start-0 w-[min(86vw,300px)] border-e border-edge bg-paper-2 shadow-[var(--sh-lg)]">
            <button
              onClick={() => setDrawer(false)}
              className="absolute end-2 top-2.5 grid size-9 place-items-center rounded-lg hover:bg-hover"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden />
            </button>
            <Sidebar
              nav={nav}
              pathname={pathname}
              onSearch={() => {
                setDrawer(false);
                setSearching(true);
              }}
              onNavigate={() => setDrawer(false)}
            />
          </div>
        </div>
      )}

      <div className="shell-main lg:ps-[var(--sidebar)]">
        <header className="no-print sticky top-0 z-20 flex h-[var(--header)] items-center gap-2 border-b border-edge bg-paper/90 px-4 backdrop-blur md:px-8">
          <button
            onClick={() => setDrawer(true)}
            className="-ms-2 grid size-10 place-items-center rounded-lg hover:bg-hover lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <div className="lg:hidden">
            <Logo />
          </div>
          <p className="label max-lg:hidden"><T>{site.tagline}</T></p>
          <div className="ms-auto flex items-center gap-2">
            {/* The wrapper does the hiding: .chip sets its own display. */}
            <span className="max-sm:hidden">
              <span className="chip">
                <span className="size-2 rounded-full bg-[var(--mint)] ring-1 ring-black/20" />
                <T>Free, no sign-up</T>
              </span>
            </span>
            <LanguageToggle />
            <button
              onClick={() => setSearching(true)}
              className="grid size-10 place-items-center rounded-lg border border-edge bg-surface hover:bg-surface-2 lg:hidden"
              aria-label="Search"
            >
              <Search className="size-[18px]" aria-hidden />
            </button>
            <button
              onClick={toggleTheme}
              className="grid size-10 place-items-center rounded-lg border border-edge bg-surface hover:bg-surface-2"
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {dark ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
            </button>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1180px] px-4 pt-8 pb-24 md:px-8 md:pt-10">
          {children}
        </main>
        <footer className="no-print border-t border-edge px-4 py-8 text-sm text-ink-3 md:px-8">
          <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3">
            <p>
              {site.name} links to free material from official bodies and the original publishers. It hosts no
              copyrighted books.
            </p>
            <p className="flex flex-wrap gap-x-4 gap-y-1">
              <span>Built by {site.author}, in tribute to Srinivasa Ramanujan.</span>
              <Link href="/contribute/" className="link font-semibold text-ink-2">
                Share a resource
              </Link>
              <Link href="/about/" className="link font-semibold text-ink-2">
                About & sources
              </Link>
            </p>
          </div>
        </footer>
      </div>

      {searching && <SearchDialog items={search} onClose={() => setSearching(false)} />}
    </LangProvider>
  );
}
