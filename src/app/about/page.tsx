import type { Metadata } from "next";
import Link from "next/link";
import { sourceChannels, sourceSites } from "@/lib/data";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About and sources",
  description: `${site.name} is a free study site built by ${site.author} as a tribute to Srinivasa Ramanujan.`,
};

const story = [
  "Srinivasa Ramanujan was born on 22 December 1887 in Erode and grew up in Kumbakonam, in a small house on Sarangapani Street. His father kept accounts as a clerk in a sari shop and his mother sang at the local temple. Money was always short, and the family took in student lodgers to get by.",
  "There was no one to teach him the mathematics he wanted. At about fifteen he got hold of a borrowed library copy of G. S. Carr's Synopsis, a dry list of some five thousand results with almost no proofs. He worked through it alone and then went past it. Paper cost money, so he did his working on a slate, rubbed it out with his elbow, and copied only the final results into his notebooks.",
  "He won a scholarship to the Government College in Kumbakonam, then lost it because he could not make himself study anything except mathematics. He failed his college examinations more than once and never took a degree. For years he had no job, went door to door looking for clerical work, and was often hungry and ill.",
  "In 1912 he found a post as a clerk at the Madras Port Trust on a small monthly salary. In January 1913 he posted a few pages of his results to G. H. Hardy at Cambridge. Hardy saw at once that they could only have come from a mathematician of the highest class, and brought him to England in 1914. Ramanujan became one of the youngest Fellows of the Royal Society and the first Indian elected a Fellow of Trinity College. He returned home in 1919 and died on 26 April 1920, aged thirty-two. His notebooks hold close to four thousand results, and mathematicians are still working on them.",
];

const blocks = [
  {
    h: "What this site is",
    p: `${site.name} is a free study index for India's competitive exams. For each exam it gathers the pattern, syllabus, subject-wise YouTube playlists, revision notes, sample papers and practice questions on one page, with PDFs you can download.`,
  },
  {
    h: "Where the material comes from",
    p: "Exam facts come from the conducting body's notification. PDFs, books and papers are linked from their original publisher: UPSC, SSC, IBPS, RRBs, NTA, NCERT, NIOS, NPTEL, SWAYAM, SATHEE and similar. Videos are embedded from the creator's own YouTube channel. Free pages on Khan Academy, Testbook, Adda247, Physics Wallah, Vedantu and BYJU'S are linked too; some of them ask for a free sign-up before a download.",
  },
  {
    h: "What it does not do",
    p: "It does not host or link to pirated books or leaked paid courses. If a book is not free from its publisher, it is not here.",
  },
  {
    h: "Notes and questions",
    p: "The revision notes and practice questions are written for this site. They are for revision, not a replacement for the standard textbooks or official past papers.",
  },
  {
    h: "Check before you rely on it",
    p: "Eligibility, dates and patterns change with every notification. Each exam page shows the date it was last checked. Always confirm against the official site before applying.",
  },
  {
    h: "Your data",
    p: "There are no accounts. Saved exams and the theme setting stay in your browser. YouTube is only contacted when you press play on a video.",
  },
];

/** Ramanujan's 1914 series for 1/π, the source of the site's logo. */
function PiFormula() {
  // MathML, written as a string because React's types do not include MathML elements.
  const mathml =
    '<math display="block"><mfrac><mn>1</mn><mi>π</mi></mfrac><mo>=</mo>' +
    "<mfrac><mrow><mn>2</mn><msqrt><mn>2</mn></msqrt></mrow><mn>9801</mn></mfrac>" +
    "<munderover><mo>∑</mo><mrow><mi>k</mi><mo>=</mo><mn>0</mn></mrow><mi>∞</mi></munderover>" +
    "<mfrac><mrow><mo>(</mo><mn>4</mn><mi>k</mi><mo>)</mo><mo>!</mo><mo>(</mo><mn>1103</mn><mo>+</mo><mn>26390</mn><mi>k</mi><mo>)</mo></mrow>" +
    "<mrow><msup><mrow><mo>(</mo><mi>k</mi><mo>!</mo><mo>)</mo></mrow><mn>4</mn></msup><msup><mn>396</mn><mrow><mn>4</mn><mi>k</mi></mrow></msup></mrow></mfrac></math>";
  return (
    <div
      role="img"
      aria-label="One over pi equals two root two over 9801, times the sum from k equals zero to infinity of (4k) factorial times (1103 plus 26390 k), divided by (k factorial) to the fourth power times 396 to the power 4k"
      className="text-[17px] md:text-[21px]"
      dangerouslySetInnerHTML={{ __html: mathml }}
    />
  );
}

const steps = [
  "Exam facts (pattern, eligibility, stages, syllabus) are taken from the conducting body's notification and website, and from summaries of them on education news sites when the official page could not be opened. Each exam page shows the date it was last checked.",
  "Books, PDFs and courses are found by searching the web for each exam and subject, then linked at the original publisher. We keep only pages that are free to open.",
  "Previous-year and sample papers are linked from the conducting body where it publishes them, and otherwise from free pages on preparation sites.",
  "YouTube playlists are picked per subject from channels that students and preparation guides recommend, and are played from the creator's own channel.",
  "Students send us resources through the Share a resource form. We check each one before adding it.",
  "The revision notes, practice questions, sample papers and exam guide PDFs are written and built for this site from the material above.",
];

const reading = [
  "Robert Kanigel, The Man Who Knew Infinity: A Life of the Genius Ramanujan (1991).",
  "G. H. Hardy, Ramanujan: Twelve Lectures on Subjects Suggested by His Life and Work (1940).",
  "S. Ramanujan, \"Modular equations and approximations to π\", Quarterly Journal of Mathematics 45 (1914), the paper with the 1/π series.",
];

type Site = { host: string; name: string; links: number };

function SiteRows({ sites }: { sites: Site[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 text-[14px] sm:grid-cols-2">
      {sites.map((s) => (
        <li key={s.host} className="flex items-baseline justify-between gap-3 border-b border-edge py-2">
          <span className="min-w-0">
            <a href={`https://${s.host}/`} target="_blank" rel="noopener noreferrer" className="link font-semibold">
              {s.host}
            </a>
            <span className="block truncate text-[12.5px] text-ink-3">{s.name}</span>
          </span>
          <span className="num shrink-0 text-ink-3">{s.links}</span>
        </li>
      ))}
    </ul>
  );
}

/** The most-linked sites, with the rest behind a "show all" toggle. */
function SiteList({ sites }: { sites: Site[] }) {
  const top = sites.slice(0, 12);
  const rest = sites.slice(12);
  return (
    <div className="mt-3">
      <SiteRows sites={top} />
      {rest.length > 0 && (
        <details>
          <summary className="link mt-3 cursor-pointer text-[14px] font-semibold">Show {rest.length} more</summary>
          <SiteRows sites={rest} />
        </details>
      )}
    </div>
  );
}

export default function AboutPage() {
  const { official, other } = sourceSites();
  const channels = sourceChannels();
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl font-extrabold md:text-5xl">About & sources</h1>

      <section className="hero c-mint mt-8 p-6 md:p-9" aria-labelledby="tribute">
        <p className="label text-ink-2">A tribute</p>
        <h2 id="tribute" className="mt-2 text-3xl font-extrabold md:text-4xl">
          Why this site is called {site.name}
        </h2>
        <p className="mt-4 text-[17px] text-ink-2">
          This site is built by <strong className="text-ink">{site.author}</strong> as a tribute to Srinivasa
          Ramanujan, who taught himself mathematics with one borrowed book and a slate.
        </p>
      </section>

      <section className="mt-3 card p-5 md:p-7" aria-labelledby="story">
        <h2 id="story" className="text-xl font-extrabold">
          The boy with a slate
        </h2>
        <div className="mt-3 space-y-4 text-[16px] leading-relaxed text-ink-2">
          {story.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <div className="mt-6 overflow-x-auto rounded-xl border border-edge bg-surface-2 px-4 py-6">
          <PiFormula />
        </div>
        <p className="mt-3 text-[14px] text-ink-3">
          His series for 1/π, published in 1914. Each extra term gives about eight more correct digits of π. The 1/π in
          our logo comes from it.
        </p>
      </section>

      <section className="mt-3 card p-5 md:p-7" aria-labelledby="promise">
        <h2 id="promise" className="text-xl font-extrabold">
          Why we built it
        </h2>
        <div className="mt-3 space-y-4 text-[16px] leading-relaxed text-ink-2">
          <p>
            Ramanujan nearly stopped. He lost his scholarship, had no teacher, and could not afford paper. The world
            came very close to never hearing of him, and it was a shortage of resources that almost did it, never a
            shortage of ability.
          </p>
          <p>
            We do not want another student to stop for that reason. Coaching and books cost money that many families
            do not have, so everything here is free: no fees, no sign-up, no paid tier. If you can read this page, you
            can use all of it.
          </p>
          <p>
            If you know a good free resource that is missing,{" "}
            <Link href="/contribute/" className="link font-semibold text-ink">
              send it to us
            </Link>{" "}
            and we will add it for the next student.
          </p>
        </div>
      </section>

      <section className="c-butter tint mt-3 rounded-2xl border border-edge p-5 md:p-7" aria-labelledby="founder">
        <p className="label">Founder&rsquo;s word</p>
        <h2 id="founder" className="mt-1 text-xl font-extrabold">
          A note from the founder
        </h2>
        <div className="mt-3 space-y-4 text-[16px] leading-relaxed text-ink-2">
          <p>
            Hi, I am {site.author}, founder of Ateegnas. I come from Nabarangpur in Odisha, where I grew up watching
            people prepare for these exams with very little to study from.
          </p>
          <p>
            They are not alone. Across India, millions of students have the ability but not the books, the coaching
            or the guidance. Among them could be the next Ramanujan, Einstein, Tesla, Edison, J. C. Bose, Kalam,
            Kiran Bedi or Kalpana Chawla, and a lack of resources should not be what holds them back.
          </p>
          <p>
            I built this website for them. It is also a place where students can{" "}
            <Link href="/contribute/" className="link">
              share what they have found
            </Link>{" "}
            and help each other prepare.
          </p>
          <p className="text-[18px] font-bold text-ink">
            I believe education should be free for everyone. That is the motto of this site.
          </p>
          <p>Thank you.</p>
          <p className="font-bold text-ink">{site.author}</p>
        </div>
      </section>

      <h2 className="mt-10 text-2xl font-extrabold">How the site works</h2>
      <div className="mt-4 space-y-3">
        {blocks.map((b) => (
          <section key={b.h} className="card p-5">
            <h3 className="text-lg font-extrabold">{b.h}</h3>
            <p className="mt-2 text-ink-2">{b.p}</p>
          </section>
        ))}
      </div>

      <h2 id="references" className="mt-10 scroll-mt-24 text-2xl font-extrabold">
        References: where everything comes from
      </h2>
      <section className="card mt-4 p-5 md:p-7">
        <h3 className="text-lg font-extrabold">How the material is collected</h3>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-ink-2">
          {steps.map((t) => (
            <li key={t.slice(0, 24)}>{t}</li>
          ))}
        </ol>
      </section>
      <section className="card mt-3 p-5 md:p-7">
        <h3 className="text-lg font-extrabold">
          Official and government websites <span className="num text-ink-3">{official.length}</span>
        </h3>
        <p className="mt-1 text-[14px] text-ink-3">
          Conducting bodies, government portals and public institutions. The number is how many links on this site point
          there.
        </p>
        <SiteList sites={official} />
      </section>
      <section className="card mt-3 p-5 md:p-7">
        <h3 className="text-lg font-extrabold">
          Other websites <span className="num text-ink-3">{other.length}</span>
        </h3>
        <p className="mt-1 text-[14px] text-ink-3">
          Institutes, free learning platforms, preparation sites and news sites. Their free pages are linked; all
          content there belongs to its publisher.
        </p>
        <SiteList sites={other} />
      </section>
      <section className="card mt-3 p-5 md:p-7">
        <h3 className="text-lg font-extrabold">
          YouTube channels <span className="num text-ink-3">{channels.length}</span>
        </h3>
        <p className="mt-1 text-[14px] text-ink-3">Videos stay on YouTube and belong to their creators.</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {channels.map((c) => (
            <li key={c.name}>
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="chip">
                {c.name}
                {c.playlists > 0 && <span className="num text-ink-3">{c.playlists}</span>}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="card mt-3 p-5 md:p-7">
        <h3 className="text-lg font-extrabold">Further reading on Ramanujan</h3>
        <ul className="mt-3 list-disc space-y-1.5 ps-5 text-ink-2">
          {reading.map((r) => (
            <li key={r.slice(0, 24)}>{r}</li>
          ))}
        </ul>
        <p className="mt-3 text-[14px] text-ink-3">
          Is something of yours linked here that should not be, or credited wrongly? Tell us through the{" "}
          <Link href="/contribute/" className="link">
            Share a resource
          </Link>{" "}
          form and we will fix or remove it.
        </p>
      </section>
    </div>
  );
}
