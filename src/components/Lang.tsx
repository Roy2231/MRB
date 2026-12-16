"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Languages } from "lucide-react";
import { dictionary, locales, type LocaleCode } from "@/lib/i18n";

// The chosen language lives in this browser only (localStorage). Pages are built in English
// and the interface text is swapped after load.
const Ctx = createContext<{ lang: LocaleCode; setLang: (l: LocaleCode) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, set] = useState<LocaleCode>("en");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang");
      if (saved && locales.some((l) => l.code === saved)) set(saved as LocaleCode);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: LocaleCode) => {
    set(l);
    try {
      localStorage.setItem("lang", l);
    } catch {}
  };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

/** Returns a function that translates interface text, falling back to the English given. */
export function useT() {
  const { lang } = useLang();
  return (text: string) => dictionary[lang]?.[text] ?? text;
}

/** Translates its text: <T>Sample papers</T>. */
export function T({ children }: { children: string }) {
  return <>{useT()(children)}</>;
}

/** The YouTube language name for the chosen site language, e.g. "Telugu". */
export function useVideoLanguage() {
  const { lang } = useLang();
  return locales.find((l) => l.code === lang)?.video ?? "English";
}

export function LanguageToggle() {
  const { lang, setLang } = useLang();
  return (
    <label className="relative flex h-10 items-center gap-1.5 rounded-lg border border-edge bg-surface ps-2.5 text-[13px] font-bold shadow-[var(--sh-sm)] hover:bg-surface-2">
      <Languages className="size-4 shrink-0" aria-hidden />
      <span className="sr-only">Language</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as LocaleCode)}
        className="h-full cursor-pointer appearance-none bg-transparent pe-2.5 outline-none"
      >
        {locales.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Shown where videos are listed. If the student's language has no videos in `available`,
 * it says so, points to Hindi and English, and asks them to share one.
 */
export function VideoLanguageNote({ available, libraryLink }: { available: string[]; libraryLink?: boolean }) {
  const { lang } = useLang();
  const t = useT();
  const mine = useVideoLanguage();
  if (lang === "en" || lang === "hi") return null;
  const have = available.includes(mine);
  if (have && !libraryLink) return null;
  return (
    <p className="tint mb-4 rounded-xl border border-edge px-4 py-3 text-[14px]">
      {have ? (
        <Link href="/videos/" className="link font-bold">
          {t("See videos in your language")} →
        </Link>
      ) : (
        <>
          {t("We don't have videos in your language here yet.")} {t("Watch in Hindi or English for now.")}{" "}
          <Link href={`/contribute/?lang=${mine}`} className="link font-bold">
            {t("Know a good one? Share it with us.")}
          </Link>
        </>
      )}
    </p>
  );
}

/** One line telling non-English readers that the long text is still in English. */
export function ContentLanguageNote() {
  const { lang } = useLang();
  const t = useT();
  if (lang === "en") return null;
  return <p className="mt-3 text-[13px] text-ink-3">{t("Exam details and notes are in English for now.")}</p>;
}
