"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { GraduationCap, Menu, Moon, Search, Sun, X } from "lucide-react";
import { CategoryIcon } from "./icons";
import { site } from "@/lib/site";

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
  { href: "/exams/", label: "Exams" },
  { href: "/subjects/", label: "Subjects & notes" },
  { href: "/videos/", label: "Videos" },
  { href: "/sample-papers/", label: "Sample papers" },
  { href: "/saved/", label: "Saved" },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${site.name} home`}>
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-[var(--primary-ink)]">
        <GraduationCap className="size-5" aria-hidden strokeWidth={2.2} />
      </span>
      <span className="font-display text-[22px] leading-none font-semibold">{site.name}</span>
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0c1430]/55 p-4 pt-[12vh] backdrop-blur-sm"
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
                <span className="tile size-8 rounded-lg text-[11px] font-bold">{r.kind[0]}</span>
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
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);
  const currentExam = pathname.startsWith("/exams/") ? pathname.split("/")[2] : "";
  const currentCat =
    (pathname.startsWith("/category/") && pathname.split("/")[2]) ||
    nav.find((c) => c.exams.some((e) => e.slug === currentExam))?.slug ||
    "";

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

  useEffect(() => setMenu(false), [pathname]);

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setDark(!dark);
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header className="no-print sticky top-0 z-30 border-b border-edge bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-[var(--header)] max-w-[1240px] items-center gap-3 px-4 md:px-8">
          <Logo />
          <nav aria-label="Main" className="ms-6 max-lg:hidden">
            <ul className="flex items-center gap-1">
              {mainNav.map((n) => {
                const on = pathname.startsWith(n.href);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={on ? "page" : undefined}
                      className={`relative flex h-10 items-center rounded-full px-3.5 text-sm font-semibold ${
                        on ? "bg-surface-2 text-ink" : "text-ink-2 hover:bg-hover hover:text-ink"
                      }`}
                    >
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <button
              onClick={() => setSearching(true)}
              className="flex h-10 items-center gap-2.5 rounded-full border border-edge-strong bg-paper px-3.5 text-sm font-semibold text-ink-3 hover:text-ink max-sm:size-10 max-sm:justify-center max-sm:px-0"
              aria-label="Search exams and subjects"
            >
              <Search className="size-4" aria-hidden />
              <span className="max-sm:hidden md:min-w-[150px] md:text-left">Search exams…</span>
              <span className="kbd max-md:hidden">Ctrl K</span>
            </button>
            <button
              onClick={toggleTheme}
              className="grid size-10 place-items-center rounded-full border border-edge-strong hover:bg-hover"
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {dark ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
            </button>
            <button
              onClick={() => setMenu(!menu)}
              className="grid size-10 place-items-center rounded-full border border-edge-strong hover:bg-hover lg:hidden"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
            >
              {menu ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
        {menu && (
          <nav aria-label="Mobile" className="border-t border-edge px-4 py-3 lg:hidden">
            <ul className="grid gap-1">
              {mainNav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={`flex h-11 items-center rounded-xl px-3 text-[15px] font-semibold ${
                      pathname.startsWith(n.href) ? "bg-surface-2" : "hover:bg-hover"
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <nav aria-label="Exam categories" className="no-print border-b border-edge bg-paper-2">
        <ul className="mx-auto flex max-w-[1240px] gap-1 overflow-x-auto px-4 py-2 md:px-8">
          {nav.map((c) => {
            const on = currentCat === c.slug;
            return (
              <li key={c.slug} className={`c-${c.color} shrink-0`}>
                <Link
                  href={`/category/${c.slug}/`}
                  aria-current={on ? "page" : undefined}
                  className={`flex h-9 items-center gap-2 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap ${
                    on ? "bg-surface text-ink shadow-[var(--sh-sm)]" : "text-ink-2 hover:bg-hover hover:text-ink"
                  }`}
                >
                  <span className="tile size-5 rounded-md">
                    <CategoryIcon name={c.icon} className="size-3" />
                  </span>
                  {c.name}
                  <span className="num text-ink-4">{c.exams.length}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <main id="main" className="mx-auto w-full max-w-[1240px] px-4 pt-8 pb-24 md:px-8 md:pt-10">
        {children}
      </main>

      <footer className="no-print bg-[var(--navy)] px-4 py-12 text-[#a9b2d2] md:px-8">
        <div className="mx-auto grid max-w-[1240px] gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl font-semibold text-white">{site.name}</p>
            <p className="mt-2 max-w-sm text-sm">
              {site.tagline}. Links go to official bodies and the original publishers. No copyrighted books are
              hosted here.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold tracking-widest text-white uppercase">Study</p>
            <ul className="mt-3 space-y-2 text-sm">
              {mainNav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="hover:text-white">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/about/" className="hover:text-white">
                  About & sources
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold tracking-widest text-white uppercase">Categories</p>
            <ul className="mt-3 space-y-2 text-sm">
              {nav.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}/`} className="hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>

      {searching && <SearchDialog items={search} onClose={() => setSearching(false)} />}
    </>
  );
}
