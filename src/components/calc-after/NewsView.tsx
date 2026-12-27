// 계산기 마지막 광고 아래의 보도 요약 상자 — 자리와 규칙은 CalcNewsNote.tsx 머리말, 글은 data/<계산기>.ts
import Link from "@/components/AppLink";

export interface CalcNewsNoteItem {
  title: string;
  points: readonly string[];
  href: string;
  label: string;
  source: string;
}

export default function NewsView({ item }: { item: CalcNewsNoteItem }) {
  return (
    <section
      data-msy-module="calc-news-note"
      aria-label={item.title}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-10"
    >
      <div className="rounded-2xl border border-canvas-200 dark:border-canvas-800 bg-white dark:bg-canvas-900 p-5">
        <p className="text-sm font-bold text-navy dark:text-canvas-50">{item.title}</p>
        <ul className="mt-2 space-y-1 list-disc pl-5 text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
          {item.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <Link href={item.href} className="mt-3 inline-block text-electric font-bold hover:underline">
          {item.label} →
        </Link>
        <p className="mt-2 text-xs text-faint-blue leading-relaxed">{item.source}</p>
      </div>
    </section>
  );
}
