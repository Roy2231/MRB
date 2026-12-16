import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg p-10 text-center">
      <p className="num text-5xl font-semibold">404</p>
      <h1 className="mt-3 text-2xl font-extrabold">This page does not exist</h1>
      <p className="mt-2 text-ink-2">The link may be old. Find your exam from the full list.</p>
      <Link href="/exams/" className="btn btn-dark mt-6">
        Browse exams
      </Link>
    </div>
  );
}
