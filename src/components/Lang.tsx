"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { Languages } from "lucide-react";
import { dictionary, locales, type LocaleCode } from "@/lib/i18n";

// Every visit starts in English. A language picked from the toggle lasts for that visit only
// (sessionStorage), so it survives a reload but not a new visit.
const Ctx = createContext<{
  lang: LocaleCode;
  setLang: (l: LocaleCode) => void;
  /** True once a regional-language reader has asked to see Hindi and English videos too. */
  widened: boolean;
  setWidened: (w: boolean) => void;
}>({ lang: "en", setLang: () => {}, widened: false, setWidened: () => {} });

/** Languages shown to English and Hindi readers. "Bilingual" means Hindi plus English. */
const COMMON = ["English", "Hindi", "Hinglish", "Bilingual"];

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, set] = useState<LocaleCode>("en");
  const [widened, setWidened] = useState(false);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("lang");
      if (saved && locales.some((l) => l.code === saved)) set(saved as LocaleCode);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: LocaleCode) => {
    set(l);
    setWidened(false);
    try {
      sessionStorage.setItem("lang", l);
    } catch {}
  };
  return <Ctx.Provider value={{ lang, setLang, widened, setWidened }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

/** Returns a function that translates interface text, falling back to the English given. */
export function useT() {
  const { lang } = useLang();
  const ui = locales.find((l) => l.code === lang)?.ui ?? lang;
  return (text: string) => dictionary[ui]?.[text] ?? text;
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
        className="h-full max-w-[7.5rem] cursor-pointer appearance-none truncate bg-transparent pe-2.5 outline-none"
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
 * Decides whether a video in `language` is shown. English and Hindi readers see English, Hindi
 * and Hinglish videos. Readers of any other language see only videos in that language, unless
 * they have asked to see the Hindi and English ones too.
 */
export function useShows() {
  const { lang, widened } = useLang();
  const mine = useVideoLanguage();
  const common = lang === "en" || lang === "hi";
  return (language: string) => (common ? COMMON.includes(language) : language === mine || (widened && COMMON.includes(language)));
}

/** Renders its children only when a video in `language` should be shown to this reader. */
export function LangOnly({ language, children }: { language: string; children: React.ReactNode }) {
  return useShows()(language) ? <>{children}</> : null;
}

/** Renders its children only when at least one of `languages` should be shown to this reader. */
export function LangGroup({ languages, children }: { languages: string[]; children: React.ReactNode }) {
  const shows = useShows();
  return languages.some(shows) ? <>{children}</> : null;
}

/**
 * Shown where videos are listed. If none of the videos in `available` are in the student's
 * language, it says so, offers the Hindi and English ones, and asks them to share one.
 */
export function VideoLanguageNote({ available }: { available: string[] }) {
  const { lang, widened, setWidened } = useLang();
  const t = useT();
  const mine = useVideoLanguage();
  if (lang === "en" || lang === "hi" || available.includes(mine)) return null;
  return (
    <div className="tint mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-edge px-4 py-3 text-[14px]">
      <p className="min-w-0 flex-1 basis-64">
        {t("We don't have videos in your language here yet.")} {t("Watch in Hindi or English for now.")}{" "}
        <Link href={`/contribute/?lang=${mine}`} className="link font-bold">
          {t("Know a good one? Share it with us.")}
        </Link>
      </p>
      {!widened && available.some((l) => COMMON.includes(l)) && (
        <button className="btn shrink-0" onClick={() => setWidened(true)}>
          {t("Show Hindi and English videos")}
        </button>
      )}
    </div>
  );
}

/** One line telling non-English readers that the long text is still in English. */
export function ContentLanguageNote() {
  const { lang } = useLang();
  const t = useT();
  if (lang === "en") return null;
  return <p className="mt-3 text-[13px] text-ink-3">{t("Exam details and notes are in English for now.")}</p>;
}
