import type { Metadata } from "next";
import ContributeForm from "@/components/ContributeForm";
import { getExams, getSubjects } from "@/lib/data";
import { T } from "@/components/Lang";

export const metadata: Metadata = {
  title: "Share a free resource",
  description: "Know a good free PDF, playlist, notes page or paper? Send it to us and we will add it for other students.",
};

export default function ContributePage() {
  const targets = [...getExams().map((e) => e.name), ...getSubjects().map((s) => s.name)];
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl font-extrabold md:text-5xl"><T>Share a resource</T></h1>
      <p className="mt-3 text-ink-2">
        Know a free PDF, playlist, notes page or question paper that helped you? Send it to us. We check every
        submission and add the good ones to the right exam or subject page, so the next student finds it too.
      </p>
      <ul className="mt-5 space-y-1.5 text-[15px] text-ink-2">
        <li>
          <strong className="text-ink">Free only.</strong> It must be free for everyone to open.
        </li>
        <li>
          <strong className="text-ink">Legal only.</strong> No pirated books, leaked papers or paid course material.
        </li>
        <li>
          <strong className="text-ink">Your own notes are welcome.</strong> Upload them to Google Drive or similar and
          paste the share link.
        </li>
      </ul>
      <ContributeForm targets={targets} />
    </div>
  );
}
