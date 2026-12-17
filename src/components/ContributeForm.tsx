"use client";

import { useEffect, useState } from "react";
import { useVideoLanguage } from "./Lang";
import { Check, Copy, Paperclip, Send, X } from "lucide-react";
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

// Attachments go to /api/upload (worker/index.js), which stores them privately. Keep these in step with it.
const MAX_TOTAL = 100 * 1024 * 1024;
const MAX_FILES = 10;
const ACCEPT = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "jpg", "jpeg", "png", "webp", "zip"];
const mb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(36).padStart(2, "0")).join("");

/** Sends one file, reporting bytes sent so far. Rejects with a message the student can read. */
function putFile(id: string, file: File, onProgress: (sent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("PUT", `/api/upload?id=${id}&name=${encodeURIComponent(file.name)}`);
    x.upload.onprogress = (e) => onProgress(e.loaded);
    x.onload = () => {
      if (x.status >= 200 && x.status < 300) return resolve();
      let msg = "";
      try {
        msg = JSON.parse(x.responseText).error;
      } catch {}
      reject(new Error(msg || "The file could not be uploaded."));
    };
    x.onerror = () => reject(new Error("The upload was interrupted."));
    x.send(file);
  });
}

export default function ContributeForm({ targets }: { targets: string[] }) {
  const [status, setStatus] = useState<Status>("idle");
  const [summary, setSummary] = useState("");
  const [copied, setCopied] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const [progress, setProgress] = useState(0);
  const [errorText, setErrorText] = useState("");
  const total = files.reduce((n, f) => n + f.size, 0);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    let problem = "";
    for (const f of Array.from(list)) {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ACCEPT.includes(ext)) problem = `${f.name}: this file type is not accepted.`;
      else if (next.some((n) => n.name === f.name && n.size === f.size)) continue;
      else if (next.length >= MAX_FILES) problem = `You can attach up to ${MAX_FILES} files.`;
      else if (next.reduce((n, x) => n + x.size, 0) + f.size > MAX_TOTAL) problem = `${f.name} would take this over 100 MB.`;
      else next.push(f);
    }
    setFiles(next);
    setFileError(problem);
  }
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
    if (!get("url") && files.length === 0) {
      setFileError("Add a link or attach a file, so we have something to look at.");
      return;
    }
    setErrorText("");
    const id = newId();
    const fields = {
      Title: get("title"),
      Link: get("url") || "None (files attached)",
      Files: files.length ? files.map((x) => `${x.name} (${mb(x.size)})`).join("; ") : "None",
      "Files folder": files.length ? `R2 bucket ramanujan-uploads, folder ${new Date().toISOString().slice(0, 10)}_${id}` : "None",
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

    if (files.length) {
      // Files first: the email is only sent once every file is safely stored.
      setStatus("sending");
      setProgress(0);
      let done = 0;
      try {
        for (const file of files) {
          await putFile(id, file, (sent) => setProgress(Math.round(((done + sent) / total) * 100)));
          done += file.size;
        }
      } catch (err) {
        setErrorText(err instanceof Error ? err.message : "The file could not be uploaded.");
        setStatus("error");
        return;
      }
    }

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
            ? `${errorText ? errorText + " " : ""}Check your connection and try again, or copy the details below and send them to us another way.`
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
        <button
          type="button"
          onClick={() => {
            if (status === "sent") setFiles([]);
            setStatus("idle");
          }}
          className="btn btn-dark mt-3 ms-2"
        >
          {status === "error" ? "Try again" : "Share another"}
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
          Link <span className="font-normal text-ink-3">(optional if you attach a file)</span>
        </label>
        <input id="c-url" name="url" type="url" maxLength={500} className="field" placeholder="https://" inputMode="url" />
      </div>
      <div>
        <label htmlFor="c-files" className={label}>
          Attach files <span className="font-normal text-ink-3">(optional, up to 100 MB in total)</span>
        </label>
        <label htmlFor="c-files" className="btn cursor-pointer">
          <Paperclip className="size-4" aria-hidden />
          Choose files
        </label>
        <input
          id="c-files"
          type="file"
          multiple
          accept={ACCEPT.map((e) => "." + e).join(",")}
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <p className="mt-2 text-[13px] text-ink-3">PDF, Word, PowerPoint, Excel, text, images or ZIP. Up to {MAX_FILES} files.</p>
        {files.length > 0 && (
          <ul className="mt-3 divide-y divide-edge rounded-lg border border-edge">
            {files.map((f) => (
              <li key={f.name + f.size} className="flex items-center gap-3 px-3 py-2 text-[14px]">
                <span className="min-w-0 flex-1 truncate font-semibold">{f.name}</span>
                <span className="num shrink-0 text-[12px] text-ink-3">{mb(f.size)}</span>
                <button
                  type="button"
                  onClick={() => setFiles(files.filter((x) => x !== f))}
                  className="grid size-7 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
                  aria-label={`Remove ${f.name}`}
                >
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
            <li className="num px-3 py-2 text-[12px] text-ink-3">
              {mb(total)} of 100 MB used
            </li>
          </ul>
        )}
        {fileError && (
          <p className="mt-2 text-[13px] font-bold text-[var(--rose-ink,#b42318)]" role="alert">
            {fileError}
          </p>
        )}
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
        {status === "sending" ? (files.length && progress < 100 ? `Uploading ${progress}%` : "Sending…") : "Send to us"}
      </button>
    </form>
  );
}
