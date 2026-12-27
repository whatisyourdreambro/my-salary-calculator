// 용어 카드 — 서버 컴포넌트.
// 96KB glossaryData를 클라이언트 번들에서 제거하기 위해 카드 마크업은 서버에서 렌더링하고,
// 상호작용(공유 버튼)만 ShareTermButton 클라이언트 아일랜드로 분리한다.
// 2026-12-27: 이름·한 줄 뜻·설명이 먼저 보이고, 비유와 알아둘 점은 접어 둔다(글은 HTML 에 그대로 있다). 카드 한 장이 650px 에서 절반이 됐다.
import Link from "@/components/AppLink";
import { Hash, Sparkles, ArrowRight, ChevronDown } from "lucide-react";
import type { GlossaryItem } from "@/data/glossaryData";
import { toGlossarySlug } from "@/data/glossaryData";
import ShareTermButton from "./ShareTermButton";

export default function GlossaryCard({ item }: { item: GlossaryItem }) {
  const Icon = item.icon;
  return (
    <div className="group relative bg-card/50 backdrop-blur-sm border border-border/50 rounded-3xl p-5 sm:p-6 hover:shadow-2xl hover:shadow-primary/5 hover:border-primary/30 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 overflow-hidden flex flex-col h-full">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative z-10 flex-1">
        <div className="mb-3 flex items-start gap-3">
          <div className="shrink-0 p-2.5 bg-secondary/50 rounded-2xl text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300 shadow-sm">
            <Icon className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-xs font-semibold leading-5 text-muted-foreground">{item.category}</span>
            <h3 className="text-xl font-bold leading-7 text-foreground group-hover:text-primary transition-colors tracking-tight">
              {item.title}
            </h3>
          </div>
          <ShareTermButton title={item.title} />
        </div>

        <p className="text-sm font-medium text-muted-foreground mb-3 italic border-l-2 border-primary/30 pl-3">
          &quot;<span data-summary="">{item.summary}</span>&quot;
        </p>

        {/* 세 줄까지 — 아래 칸을 펴면 끝까지 보인다. 종전에는 손가락이 닿기만 해도 글이 늘어나 누르려던 것이 밀려났다 */}
        <p className="text-base text-foreground/80 leading-relaxed mb-3 line-clamp-3 group-has-[details[open]]:line-clamp-none">
          {item.content}
        </p>
      </div>

      <div className="relative z-10 border-t border-border/50 mt-auto">
        <details className="group/tip">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
            쉬운 비유와 알아둘 점
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open/tip:rotate-180" aria-hidden="true" />
          </summary>
          <div className="space-y-3 pb-3">
            <div className="bg-secondary/30 p-4 rounded-2xl">
              <p className="text-sm text-foreground/90">
                <span className="font-bold flex items-center gap-2 mb-2 text-foreground">
                  <Hash className="w-4 h-4 text-muted-foreground" />
                  쉽게 말하면
                </span>
                {item.analogy}
              </p>
            </div>
            <div className="bg-primary/5 p-4 rounded-2xl border border-electric/10">
              <p className="text-sm text-foreground/90">
                <span className="font-bold text-electric flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4" />
                  알아두기
                </span>
                {item.tip}
              </p>
            </div>
          </div>
        </details>
        <Link
          href={`/glossary/${toGlossarySlug(item.title)}`}
          className="flex min-h-11 items-center gap-1 border-t border-border/50 text-sm font-bold text-electric"
          aria-label={`${item.title} 자세히 보기`}
        >
          자세히 보기 <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
