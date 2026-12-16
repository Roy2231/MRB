"use client";

import { useEffect, useState } from "react";
import { useVideoLanguage } from "./Lang";
import { Check, Copy, Send } from "lucide-react";
import { site } from "@/lib/site";

const types = [
  "PDF or e-book",
  "Notes",
  "YouTube playlist or channel",
  "Previous-year or sample paper",
  "Free course",
  "Mock test",
  "Website or app",
  "Something else",
];
const languages = ["English", "Hindi", "Hinglish", "Bilingual", "Odia", "Telugu", "Tamil", "Malayalam", "Marathi", "Assamese", "Bengali", "Bodo", "Dogri", "Gujarati", "Kannada", "Kashmiri", "Konkani", "Maithili", "Manipuri", "Nepali", "Punjabi", "Sanskrit", "Santali", "Sindhi", "Urdu", "Other"];

type Status = "idle" | "sending" | "sent" | "error";

export default function ContributeForm({ targets }: { targets: string[] }) {
  const [status, setStatus] = useState<Status>("idle");
  const [summary, setSummary] = useState("");
  const [copied, setCopied] = useState(false);
  // Preselect the language from a "?lang=Telugu" link, or else the student's site language.
  const siteLanguage = useVideoLanguage();
  const [language, setLanguage] = useState("English");
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("lang");
    const pick = asked && languages.includes(asked) ? asked : siteLanguage;
    if (languages.includes(pick)) setLanguage(pick);
  }, [siteLanguage]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    // Bots fill hidden fields; people do not.
    if (get("website")) return;
    const fields = {
      Title: get("title"),
      Link: get("url"),
      Type: get("type"),
      "For exam or subject": get("target"),
      Language: get("language"),
      "Why it is useful": get("why"),
      "Sent by": get("name") || "Not given",
      Contact: get("contact") || "Not given",
    };
    const text = Object.entries(fields)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    setSummary(text);

    if (site.formEndpoint) {
      setStatus("sending");
      try {
        const res = await fetch(site.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: `Resource for ${site.name}: ${fields.Title}`,
            _template: "table",
            _captcha: "false",
            ...fields,
          }),
        });
        const data = (await res.json().catch(() => null)) as { success?: string | boolean } | null;
        setStatus(res.ok && String(data?.success ?? "true") !== "false" ? "sent" : "error");
      } catch {
        setStatus("error");
      }
      return;
    }
    if (site.contactEmail) {
      const subject = encodeURIComponent(`Resource for ${site.name}: ${fields.Title}`);
      window.location.href = `mailto:${site.contactEmail}?subject=${subject}&body=${encodeURIComponent(text)}`;
    }
    setStatus("sent");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (status === "sent" || status === "error") {
    const viaEmail = !site.formEndpoint;
    return (
      <div className="card mt-8 p-6" role="status">
        <h2 className="text-xl font-extrabold">
          {status === "error"
            ? "That did not send"
            : viaEmail && site.contactEmail
              ? "One more step: press send in your email app"
              : viaEmail
                ? "Your submission is ready"
                : "Thank you. We have it."}
        </h2>
        <p className="mt-2 text-ink-2">
          {status === "error"
            ? "Check your connection and try again, or copy the details below and send them to us another way."
            : viaEmail && site.contactEmail
              ? "Your email app should have opened with the details filled in. If it did not, copy them below and email them to us."
              : viaEmail
                ? "Copy the details below and send them to us."
                : "We check every link before adding it, so it can take a few days to appear."}
        </p>
        {(status === "error" || viaEmail) && (
          <>
            <pre className="mt-4 overflow-x-auto rounded-lg border border-edge bg-surface-2 p-3 text-[13px] whitespace-pre-wrap">
              {summary}
            </pre>
            <button type="button" onClick={copy} className="btn mt-3">
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied ? "Copied" : "Copy details"}
            </button>
          </>
        )}
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-dark mt-3 ms-2">
          Share another
        </button>
      </div>
    );
  }

  const label = "mb-1.5 block text-[14px] font-bold";
  return (
    <form onSubmit={onSubmit} className="card mt-8 space-y-5 p-5 md:p-7">
      <div>
        <label htmlFor="c-title" className={label}>
          Name of the resource
        </label>
        <input id="c-title" name="title" required maxLength={150} className="field" placeholder="e.g. NCERT Physics Class 12 Part 1" />
      </div>
      <div>
        <label htmlFor="c-url" className={label}>
          Link
        </label>
        <input id="c-url" name="url" type="url" required maxLength={500} className="field" placeholder="https://" inputMode="url" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-type" className={label}>
            What is it?
          </label>
          <select id="c-type" name="type" required className="field" defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="c-lang" className={label}>
            Language
          </label>
          <select id="c-lang" name="language" className="field" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="c-target" className={label}>
          Which exam or subject is it for?
        </label>
        <input id="c-target" name="target" required maxLength={120} list="c-targets" className="field" placeholder="e.g. SSC CGL, or Physics" />
        <datalist id="c-targets">
          {targets.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      </div>
      <div>
        <label htmlFor="c-why" className={label}>
          Why is it useful? <span className="font-normal text-ink-3">(optional)</span>
        </label>
        <textarea id="c-why" name="why" maxLength={800} className="field" placeholder="What it covers and who it suits" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className={label}>
            Your name <span className="font-normal text-ink-3">(optional)</span>
          </label>
          <input id="c-name" name="name" maxLength={80} className="field" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="c-contact" className={label}>
            Email, if we may reply <span className="font-normal text-ink-3">(optional)</span>
          </label>
          <input id="c-contact" name="contact" type="email" maxLength={120} className="field" autoComplete="email" />
        </div>
      </div>
      <div className="hidden" aria-hidden>
        <label htmlFor="c-website">Leave this empty</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="flex items-start gap-3 text-[15px]">
        <input type="checkbox" required className="mt-1 size-4 accent-[var(--accent)]" />
        <span>This resource is free to use and legal to share. It is not a pirated book or paid course material.</span>
      </label>
      <button type="submit" className="btn btn-dark" disabled={status === "sending"}>
        <Send className="size-4" aria-hidden />
        {status === "sending" ? "Sending…" : "Send to us"}
      </button>
    </form>
  );
}
