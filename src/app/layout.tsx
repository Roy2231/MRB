import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Outfit } from "next/font/google";
import "./globals.css";
import Shell, { type NavCategory, type SearchItem } from "@/components/Shell";
import { examsIn, getCategories, getExams, getSubjects, subjectColor } from "@/lib/data";
import { site } from "@/lib/site";

const body = DM_Sans({ variable: "--font-body", subsets: ["latin"] });
const heading = Outfit({ variable: "--font-heading", subsets: ["latin"] });
const code = DM_Mono({ variable: "--font-code", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: `${site.name}: ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  metadataBase: new URL(site.url),
  openGraph: { siteName: site.name, type: "website", locale: "en_IN", url: site.url },
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f4ea" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f0c" },
  ],
};

// Runs before paint so a saved dark theme never flashes light.
const themeScript = `try{var t=localStorage.getItem("theme");if(!t&&matchMedia("(prefers-color-scheme: dark)").matches)t="dark";if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = getCategories();
  const nav: NavCategory[] = categories.map((c) => ({
    slug: c.slug,
    short: c.short,
    name: c.name,
    color: c.color,
    icon: c.icon,
    exams: examsIn(c.slug).map((e) => ({ slug: e.slug, name: e.name })),
  }));
  const colorOf = Object.fromEntries(categories.map((c) => [c.slug, c.color]));
  const search: SearchItem[] = [
    ...getExams().map((e) => ({
      href: `/exams/${e.slug}/`,
      title: e.name,
      sub: e.fullName,
      kind: "Exam" as const,
      color: colorOf[e.category] ?? "lilac",
      keywords: `${e.name} ${e.fullName} ${e.conductingBody}`.toLowerCase(),
    })),
    ...getSubjects().map((s) => ({
      href: `/subjects/${s.slug}/`,
      title: s.name,
      sub: "Notes, playlists and practice questions",
      kind: "Subject" as const,
      color: subjectColor(s.slug),
      keywords: `${s.name} ${s.topics.map((t) => t.name).join(" ")}`.toLowerCase(),
    })),
    ...categories.map((c) => ({
      href: `/category/${c.slug}/`,
      title: c.name,
      sub: c.description,
      kind: "Category" as const,
      color: c.color,
      keywords: `${c.name} ${c.short}`.toLowerCase(),
    })),
  ];

  return (
    <html
      lang="en"
      className={`${body.variable} ${heading.variable} ${code.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell nav={nav} search={search}>
          {children}
        </Shell>
      </body>
    </html>
  );
}
