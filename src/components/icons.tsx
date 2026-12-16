import {
  Atom, BookOpen, Calculator, FlaskConical, Globe2, GraduationCap, Landmark, Languages, Leaf,
  Monitor, PiggyBank, Puzzle, Scale, ScrollText, Shield, Sigma, TrainFront, TrendingUp, Wrench,
  Zap, Cpu, Building2, Newspaper, Baby, CircuitBoard, Microscope, Cog, Stethoscope, Briefcase, Gavel, Dna, Receipt, Building, type LucideIcon,
} from "lucide-react";

const categoryIcons: Record<string, LucideIcon> = {
  shield: Shield,
  landmark: Landmark,
  bank: PiggyBank,
  train: TrainFront,
  book: GraduationCap,
  landmark2: Building,
  cog: Cog,
  stethoscope: Stethoscope,
  briefcase: Briefcase,
  scale: Gavel,
};

const subjectIcons: Record<string, LucideIcon> = {
  "quantitative-aptitude": Calculator,
  reasoning: Puzzle,
  english: Languages,
  "general-awareness": Newspaper,
  "indian-history": ScrollText,
  geography: Globe2,
  "indian-polity": Scale,
  "indian-economy": TrendingUp,
  "general-science": Microscope,
  mathematics: Sigma,
  physics: Atom,
  chemistry: FlaskConical,
  "computer-awareness": Monitor,
  "banking-awareness": PiggyBank,
  hindi: Languages,
  environment: Leaf,
  "teaching-research-aptitude": GraduationCap,
  "child-development-pedagogy": Baby,
  "civil-engineering": Building2,
  "mechanical-engineering": Wrench,
  "electrical-engineering": Zap,
  "electronics-engineering": CircuitBoard,
  "computer-science": Cpu,
  "statistics-actuarial": Sigma,
  biology: Dna,
  "legal-aptitude": Gavel,
  accountancy: Receipt,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const I = categoryIcons[name] ?? BookOpen;
  return <I className={className} aria-hidden strokeWidth={2.2} />;
}

export function SubjectIcon({ slug, className }: { slug: string; className?: string }) {
  const I = subjectIcons[slug] ?? BookOpen;
  return <I className={className} aria-hidden strokeWidth={2.2} />;
}
