"use client";

// 용어 사전 탐색기 — 클라이언트 아일랜드.
// 카드 마크업은 서버에서 렌더링되어 cards(ReactNode[])로 전달받고,
// 이 컴포넌트는 경량 검색 인덱스(index)만으로 표시/숨김을 제어한다.
// → 96KB glossaryData·framer-motion이 이 페이지의 클라이언트 번들에서 제거됨.
// 2026-12-27: 첫 글자부터(첫소리 ㄱㅁㅇㄱ 도) 바로 아래에 뜻이 뜨고, ㄱ~ㅎ 칸으로 고르고, '오늘의 용어'는 카드 한 벌에서 한 장씩 넘긴다.
import { useEffect, useMemo, useRef, useState, type AnimationEvent, type MouseEvent, type ReactNode } from "react";
import Link from "@/components/AppLink";
import ListSearch from "@/components/ListSearch";
import { useListTools } from "@/hooks/useListTools";
import { normalizeSearch } from "@/lib/normalizeSearch";
import { ArrowRight, RotateCw, SearchX, Sparkles } from "lucide-react";
import "./glossary.css";

export interface GlossaryIndexItem {
  title: string;
  category: string;
  slug: string;
  summary: string;
  /** 첫소리 — ㄱ~ㅎ, 영문은 "A~Z" */
  first: string;
}

export interface GlossaryPick {
  title: string;
  summary: string;
  content: string;
  slug: string;
}

const categories = [
  "전체",
  "4대 보험 & 세금",
  "급여 & 근로기준법",
  "금융 & 투자",
  "부동산 & 대출",
  "경제 용어",
];

const TRY_WORDS = ["국민연금", "통상임금", "IRP", "과세표준"];

interface Props {
  index: GlossaryIndexItem[];
  picks: GlossaryPick[];
  cards: ReactNode[];
  /** 카테고리 필터 직후 광고 슬롯 (서버에서 주입) */
  topAd?: ReactNode;
  /** 페이지 하단 광고 슬롯 (서버에서 주입) */
  bottomAd?: ReactNode;
}

function PickCard({ pick, children }: { pick: GlossaryPick; children?: ReactNode }) {
  return (
    <>
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Sparkles className="w-32 h-32 text-primary" />
      </div>

      <div className="flex min-h-11 items-center justify-between gap-3 mb-4 relative z-10">
        <div className="flex items-center gap-2 text-link font-bold text-sm">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>오늘의 용어</span>
        </div>
        {children}
      </div>

      <div className="relative z-10">
        <h2 className="text-3xl font-bold text-navy mb-3">{pick.title}</h2>
        <p className="text-xl text-faint-blue font-light italic mb-6">
          &quot;{pick.summary}&quot;
        </p>
        <div className="bg-white/40 dark:bg-white/5 rounded-xl p-5 sm:p-6 border border-white/40 dark:border-white/5">
          <p className="text-faint-blue leading-relaxed">{pick.content}</p>
        </div>
        <Link
          href={`/glossary/${pick.slug}`}
          className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-electric"
        >
          자세히 보기 <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}

const DECK = "bg-gradient-to-br term-edf1f5 dark:from-[#162E4A] dark:to-[#0A1829] border border-white/10 rounded-3xl shadow-2xl";

export default function GlossaryExplorer({
  index,
  picks,
  cards,
  topAd,
  bottomAd,
}: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [first, setFirst] = useState("");
  const [pickIndex, setPickIndex] = useState(0);
  /** 방금 넘긴 카드 — 옆으로 날아가는 동안만 겹쳐 그린다 */
  const [gone, setGone] = useState<GlossaryPick | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const { tools, load, glide } = useListTools(grid, ":scope > div");

  const searchTexts = useMemo(() => index.map((item) => normalizeSearch(`${item.title} ${item.summary}`)), [index]);
  const firsts = useMemo(() => {
    const seen = new Set(index.map((item) => item.first));
    return [...seen].sort((a, b) => Number(a > "z") === Number(b > "z") ? a.localeCompare(b, "ko") : a > "z" ? -1 : 1);
  }, [index]);

  const visible = useMemo(() => {
    const q = normalizeSearch(searchTerm);
    const inside = index.map((item) => (selectedCategory === "전체" || item.category === selectedCategory) && (!first || item.first === first));
    const found = index.map((_, i) => inside[i] && (q === "" || searchTexts[i].includes(q)));
    if (found.some(Boolean) || !tools) return found;
    // 한 개도 없으면 치는 도중의 한글·첫소리, 낱말로 나눠 다시 찾는다(listTools.ts)
    const fits = tools.findLoose(searchTerm, index.map((item) => [item.title, item.summary]));
    return index.map((_, i) => inside[i] && fits[i]);
  }, [index, searchTexts, searchTerm, selectedCategory, first, tools]);

  const visibleCount = visible.filter(Boolean).length;
  const isFiltered = searchTerm.trim() !== "" || selectedCategory !== "전체" || first !== "";
  const pick = picks[pickIndex % picks.length];
  // 찾기 칸 바로 아래에 뜨는 다섯 — 이름이 그 말로 시작하는 것, 이름에 있는 것, 뜻에 있는 것 차례
  const hits = useMemo(() => {
    const q = normalizeSearch(searchTerm);
    if (!q) return [];
    const near = (item: GlossaryIndexItem) => { const at = normalizeSearch(item.title).indexOf(q); return at < 0 ? 2 : at ? 1 : 0; };
    return index.filter((_, i) => visible[i]).sort((a, b) => near(a) - near(b)).slice(0, 5)
      .map((item) => ({ href: `/glossary/${item.slug}`, name: item.title, sub: item.summary }));
  }, [index, visible, searchTerm]);

  // 카드 속 글자를 짚는다 — 카드는 서버가 그린 것이라 태그를 넣지 않고 브라우저의 글자 칠하기(CSS Custom Highlight)를 쓴다. 없는 브라우저는 그대로
  useEffect(() => {
    if (!tools || !("highlights" in CSS) || !grid.current) return;
    const ranges: Range[] = [];
    if (searchTerm.trim()) grid.current.querySelectorAll(":scope > div:not(.hidden) :is(h3, [data-summary])").forEach((el) => {
      const node = Array.from(el.childNodes).find((child): child is Text => child instanceof Text && child.data.length > 1);
      if (!node) return;
      let at = 0;
      for (const [part, hit] of tools.markSegments(node.data, searchTerm)) {
        if (hit) {
          const range = new Range();
          range.setStart(node, at);
          range.setEnd(node, at + part.length);
          ranges.push(range);
        }
        at += part.length;
      }
    });
    CSS.highlights.set("ms-found", new Highlight(...ranges));
    return () => { CSS.highlights.delete("ms-found"); };
  }, [tools, searchTerm, visible]);

  // 넘기면 카드와 함께 단추도 새로 생긴다 → 자판으로 눌렀을 때(detail 0)는 새 단추로 초점을 옮겨 이어서 넘길 수 있게 한다
  const again = useRef<HTMLButtonElement>(null);
  const byKey = useRef(false);
  const next = (event: MouseEvent) => {
    byKey.current = event.detail === 0;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setGone(pick);
    setPickIndex((i) => i + 1);
  };
  useEffect(() => { if (byKey.current) again.current?.focus({ preventScroll: true }); }, [pickIndex]);
  const clear = () => { setSearchTerm(""); setSelectedCategory("전체"); setFirst(""); };

  return (
    <>
      {/* Search Bar — 히어로 하단에 겹치도록 배치 */}
      <div className="max-w-xl mx-auto relative z-30 px-4 -mt-4 mb-4" onPointerDown={load} onFocus={load}>
        <ListSearch
          id="glossary-search"
          label="금융 용어 검색"
          placeholder="예: 국민연금, ㄱㅁㅇㄱ, IRP"
          value={searchTerm}
          onChange={setSearchTerm}
          tools={tools}
          count={`${visibleCount}개`}
          spoken={isFiltered ? `용어 ${visibleCount}개를 찾았습니다` : ""}
          hits={hits}
          all={`용어 ${visibleCount}개 모두 보기`}
          inputClassName="toss-input !pl-12"
        />
      </div>

      <div className="page-width relative z-20 pt-8 sm:pt-4">
        {/* Today's Term Card */}
        <div className="max-w-3xl mx-auto mb-10 sm:mb-6">
          {/* 뒤에 겹친 두 장 — 더 있다는 뜻. 넘기면 맨 위 장이 옆으로 날아가고 다음 장이 올라온다 */}
          <div className="ms-deck">
            <i aria-hidden="true" className={DECK} />
            <i aria-hidden="true" className={DECK} />
            {/* dark: 변형 필수 — 라이트 고정 배경 + .dark의 text-navy 흰색 반전으로
                다크모드에서 제목이 안 보이던 버그 (2026-07-06 감사) */}
            <div key={pickIndex} data-dealt={pickIndex ? "" : undefined} className={`${DECK} p-6 sm:p-8 relative overflow-hidden group`}>
              <PickCard pick={pick}>
                <button
                  ref={again}
                  type="button"
                  onClick={next}
                  className="ms-again inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-bold text-link"
                >
                  <RotateCw className="w-4 h-4" aria-hidden="true" />
                  다른 용어 보기
                </button>
              </PickCard>
            </div>
            {gone && (
              <div
                key={gone.slug}
                aria-hidden="true"
                inert
                onAnimationEnd={(event: AnimationEvent) => { if (event.target === event.currentTarget) setGone(null); }}
                className={`ms-dealt ${DECK} p-6 sm:p-8 overflow-hidden`}
              >
                <PickCard pick={gone} />
              </div>
            )}
          </div>
        </div>

        {/* Category Filter */}
        <div onPointerDown={load} onFocus={load}>
          <div className="ms-chips flex flex-wrap justify-center gap-2 py-1 mb-2 sm:gap-2.5">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => glide(() => setSelectedCategory(category))}
                className={`min-h-11 px-5 py-2.5 rounded-full text-sm font-bold transition-colors duration-300 ${
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground border border-primary"
                    : "bg-card text-muted-foreground hover:bg-accent term-text-accent-foreground border border-border hover:border-primary/50"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
          {/* 아래 광고와는 종전만큼(48px) 떨어뜨린다 — 글자를 누르려다 광고를 누르지 않게 */}
          <div role="group" aria-label="첫 글자로 고르기" className="ms-chips ms-quick-font flex flex-wrap justify-center gap-1 py-1 mb-10">
            {["", ...firsts].map((letter) => (
              <button
                key={letter}
                type="button"
                aria-pressed={first === letter}
                aria-label={letter ? `${letter} 로 시작하는 용어` : "모든 글자"}
                onClick={() => glide(() => setFirst(first === letter ? "" : letter))}
                className={`min-h-11 min-w-11 px-2.5 rounded-xl text-[15px] font-bold transition-colors ${
                  first === letter ? "bg-accent text-link" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {letter || "ㄱ~Z"}
              </button>
            ))}
          </div>
        </div>

        {/* 카테고리 필터 직후 광고 — 의도 정점 */}
        {topAd && <div className="max-w-3xl mx-auto mb-10">{topAd}</div>}

        {/* Glossary Grid — 서버 렌더링된 카드를 hidden 토글로만 필터링 (SEO: 전체 카드가 항상 DOM에 존재) */}
        <div ref={grid} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {cards.map((card, i) => (
            <div key={index[i].title} className={visible[i] ? "" : "hidden"}>
              {card}
            </div>
          ))}
        </div>

        {/* 페이지 하단 광고 + 쿠팡 — 모든 용어 본 후 노출 */}
        {visibleCount > 0 && bottomAd && (
          <div className="mt-16 max-w-3xl mx-auto">{bottomAd}</div>
        )}

        {visibleCount === 0 && (
          <div data-ms-enter="new" className="text-center py-16 sm:py-24">
            <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <SearchX className="w-9 h-9 text-muted-foreground" aria-hidden="true" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-3">
              검색 결과가 없습니다
            </h3>
            <p className="text-lg text-muted-foreground">
              낱말을 짧게 줄여 보거나, 많이 찾는 말을 눌러 보세요.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {TRY_WORDS.map((word) => (
                <button key={word} type="button" onClick={() => { clear(); setSearchTerm(word); }} className="ms-button ms-button-secondary text-sm">{word}</button>
              ))}
              <button type="button" onClick={clear} className="ms-button ms-button-primary text-sm">모두 보기</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
