import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryIcon } from "@/components/icons";
import { Breadcrumb, ExamCard } from "@/components/ui";
import { examsIn, getCategories, getCategory } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getCategories().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).slug);
  return c ? { title: `${c.name} exams`, description: c.description } : {};
}

export default async function CategoryPage({ params }: Props) {
  const c = getCategory((await params).slug);
  if (!c) notFound();
  const exams = examsIn(c.slug);
  return (
    <div className={`c-${c.color}`}>
      <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/exams/", label: "Exams" }, { label: c.name }]} />
      <header className="hero p-7 md:p-12">
        <CategoryIcon
          name={c.icon}
          className="pointer-events-none absolute -end-6 -bottom-10 size-56 opacity-[0.12] max-sm:hidden"
        />
        <p className="label flex items-center gap-2 text-ink-2">
          <span className="h-[3px] w-8 rounded-full bg-cat" />
          Category {c.number}
        </p>
        <h1 className="mt-3 text-4xl font-semibold md:text-6xl">{c.name}</h1>
        <p className="mt-3 max-w-2xl text-[17px] text-ink-2">{c.description}</p>
        <p className="mt-5 chip">
          {exams.length} exams
        </p>
      </header>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {exams.map((e) => (
          <ExamCard key={e.slug} exam={e} color={c.color} icon={c.icon} />
        ))}
      </div>
      {exams.length === 0 && (
        <p className="card mt-8 p-8 text-center text-ink-2">Exams for this category are being added.</p>
      )}
    </div>
  );
}
