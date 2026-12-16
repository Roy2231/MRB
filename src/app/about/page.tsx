import type { Metadata } from "next";
import Link from "next/link";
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

export default function AboutPage() {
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

      <h2 className="mt-10 text-2xl font-extrabold">How the site works</h2>
      <div className="mt-4 space-y-3">
        {blocks.map((b) => (
          <section key={b.h} className="card p-5">
            <h3 className="text-lg font-extrabold">{b.h}</h3>
            <p className="mt-2 text-ink-2">{b.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
