"use client";

// /qna 클라이언트 — 검색/카테고리 필터 + 아코디언만 담당.
// qnaData(80KB)는 더 이상 import하지 않고, 서버에서 slug까지 계산된
// items를 props로 받는다 → 클라이언트 번들 경량화.
// 2026-12-27: 누르면 답이 그 자리에서 바로 열리고(아래 광고가 0.3초 동안 밀리지 않는다) 아래 질문들은 미끄러져 내려간다. Q 가 뒤집혀 A 가 된다.
//   여러 개를 함께 열어 둘 수 있다 — 종전에는 다른 질문을 열면 위의 긴 답이 닫히며 누른 질문이 화면 밖으로 올라가 버렸다.
import { useState, useMemo, useRef } from "react";
import Link from "@/components/AppLink";
import {
  HelpCircle,
  Wallet,
  Landmark,
  Briefcase,
  TrendingUp,
  ChevronDown,
  ArrowRight,
  Sparkles,
  GraduationCap,
  Calculator,
} from "lucide-react";
import type { ElementType } from "react";
import type { QnaItem } from "@/data/qnaData";
import { HomeTopAd, InArticleAd, GuideMidAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ListSearch, { Marked } from "@/components/ListSearch";
import PenText from "@/components/PenText";
import { useListTools } from "@/hooks/useListTools";
import { normalizeSearch } from "@/lib/normalizeSearch";

export type QnaListItem = QnaItem & { slug: string };

const TRY_WORDS = ["퇴직금", "실업급여", "연말정산", "연차"];

const categories: {
  id: string;
  name: string;
  icon: ElementType;
}[] = [
  { id: "전체", name: "전체보기", icon: HelpCircle },
  { id: "연봉 & 수당", name: "연봉/수당", icon: Wallet },
  // 2026-09-06 전수검사 정정: 종전 id "4대보험 & 세금" 은 qnaData 에 없는
  // 값이라 이 칩을 누르면 항상 0건이었다(빈 화면 + 아래 광고 2유닛 동시 소멸).
  // 실존 카테고리로 교체하고, 아래 CATEGORIES 파생에서 데이터에 없는 id 는
  // 자동으로 걸러 같은 사고가 조용히 재발하지 않게 한다.
  { id: "실업급여 & 고용보험", name: "실업급여", icon: Landmark },
  { id: "퇴직 & 이직", name: "퇴직/이직", icon: Briefcase },
  { id: "연말정산 & 세금", name: "연말정산", icon: Calculator },
  { id: "사회초년생 & 재테크", name: "재테크", icon: TrendingUp },
];

export default function QnaPageClient({ items }: { items: QnaListItem[] }) {
  const [openSlugs, setOpenSlugs] = useState<ReadonlySet<string>>(
    () => new Set(items.slice(0, 1).map((item) => item.slug))
  );
  /** 방금 연 답 — 이것만 차례로 떠오르고 형광펜이 그어진다(처음부터 열려 있던 답은 가만히 있다) */
  const [fresh, setFresh] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("전체");
  const list = useRef<HTMLDivElement>(null);
  const { tools, load, glide } = useListTools(list, "[data-qna]", "hsl(var(--card))");

  // 데이터에 실제로 존재하는 카테고리만 칩으로 노출한다.
  // 하드코딩 id 에 오타가 나면 종전에는 "누르면 항상 0건"인 죽은 칩이 조용히
  // 남았다(그리고 하단 광고까지 함께 사라졌다). 여기서 걸러 두면 데이터가
  // 바뀌어도 죽은 칩이 생기지 않는다.
  const visibleCategories = useMemo(() => {
    const present = new Set(items.map((i) => i.category));
    return categories.filter((c) => c.id === "전체" || present.has(c.id));
  }, [items]);

  // 검색 대상 = 질문 + 결론 + 상세 설명 + 팁(태그 제거, 띄어쓰기·대소문자 무시)
  const searchTexts = useMemo(
    () =>
      new Map(
        items.map((item) => [
          item.slug,
          normalizeSearch(
            [item.question, item.answer.conclusion, ...item.answer.details, item.answer.tip ?? ""]
              .join(" ")
              .replace(/<[^>]+>/g, "")
          ),
        ])
      ),
    [items]
  );

  const filteredData = useMemo(() => {
    const q = normalizeSearch(searchTerm);
    const inCategory = items.filter((item) => activeCategory === "전체" || item.category === activeCategory);
    const textOf = (item: (typeof items)[number]) => searchTexts.get(item.slug) ?? "";
    const found = inCategory.filter((item) => q === "" || textOf(item).includes(q));
    if (found.length > 0 || !tools) return found;
    // 한 개도 없으면 치는 도중의 한글, 낱말로 나눠 다시 찾는다(listTools.ts)
    const fits = tools.findLoose(searchTerm, inCategory.map((item) => [item.question, textOf(item)]));
    return inCategory.filter((_, i) => fits[i]);
  }, [items, searchTexts, searchTerm, activeCategory, tools]);
  const isFiltered = searchTerm.trim() !== "" || activeCategory !== "전체";
  // 찾기 칸 바로 아래에 뜨는 것 — 질문에 있는 것이 앞서고, 결론 한 줄이 함께 보인다
  const hits = useMemo(() => {
    const q = normalizeSearch(searchTerm);
    const asked = (item: QnaListItem) => normalizeSearch(item.question).includes(q);
    return q ? [...filteredData.filter(asked), ...filteredData.filter((item) => !asked(item))].slice(0, 5)
      .map((item) => ({ href: `/qna/${item.slug}`, name: item.question, sub: item.answer.conclusion })) : [];
  }, [filteredData, searchTerm]);

  const groupedByCategory = useMemo(() => {
    return filteredData.reduce((acc, item) => {
      (acc[item.category] = acc[item.category] || []).push(item);
      return acc;
    }, {} as Record<string, QnaListItem[]>);
  }, [filteredData]);

  const toggleAccordion = (slug: string, button: HTMLElement) => {
    const opening = !openSlugs.has(slug);
    glide(() => {
      setFresh(opening ? slug : "");
      setOpenSlugs((now) => {
        const next = new Set(now);
        if (opening) next.add(slug);
        else next.delete(slug);
        return next;
      });
    });
    // 화면 맨 아래의 질문을 열면 답이 화면 밖에 있다 — 결론이 보일 만큼만 민다
    if (opening) requestAnimationFrame(() => {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      button.parentElement?.querySelector("[data-key-point]")?.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
    });
  };

  return (
    <>
      {/* Search & Filter Section — sticky 제거: 고정 시 광고·본문을 가려 이탈 유발 */}
      <section className="relative z-30 -mt-16 px-4" onPointerDown={load} onFocus={load}>
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-6 rounded-3xl shadow-2xl border border-white/20 backdrop-blur-xl bg-white/80">
            <ListSearch
              id="qna-search"
              label="금융 질문 검색"
              placeholder="예: 퇴직금, 연말정산"
              value={searchTerm}
              onChange={setSearchTerm}
              tools={tools}
              count={`${filteredData.length}개`}
              spoken={isFiltered ? `질문 ${filteredData.length}개를 찾았습니다` : ""}
              hits={hits}
              all={`질문 ${filteredData.length}개 모두 보기`}
              className="mb-4 sm:mb-6"
              inputClassName="w-full pl-12 pr-4 py-4 bg-secondary/50 border border-border rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-lg font-medium"
            />

            <div className="ms-chips flex flex-wrap justify-center gap-2 [--page-gutter:1.5rem]">
              {visibleCategories.map(({ id, name, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={activeCategory === id}
                  onClick={() => glide(() => setActiveCategory(id))}
                  className={`px-4 py-3 text-sm font-bold rounded-xl transition-all duration-200 flex items-center gap-2 border ${
                    activeCategory === id
                      ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/25 scale-105"
                      : "bg-background hover:bg-secondary text-muted-foreground border-border hover:border-primary/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 검색바 직후 광고 — 사용자 의도 정점 */}
      <div className="max-w-3xl mx-auto px-4 mt-8">
        <HomeTopAd />
      </div>

      {/* Q&A List Section */}
      <section className="max-w-4xl mx-auto px-4">
        <div ref={list} className="space-y-16">
          {Object.entries(groupedByCategory).map(([category, categoryItems], groupIdx) => (
            <div key={category}>
              <h2 className="flex items-center gap-3 text-2xl font-bold text-foreground mb-8 pl-4 border-l-4 border-primary">
                {category}
                <span className="text-sm font-normal text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                  {categoryItems.length}개
                </span>
              </h2>

              <div className="space-y-4">
                {categoryItems.map((item) => {
                  const isActive = openSlugs.has(item.slug);

                  return (
                    <div
                      key={item.slug}
                      data-qna=""
                      className={`group rounded-3xl border transition-[border-color,background-color,box-shadow] duration-300 overflow-hidden ${
                        isActive
                          ? "bg-card border-primary shadow-xl ring-1 ring-primary/20"
                          : "bg-card/50 border-border hover:border-primary/50 hover:bg-card hover:shadow-lg"
                      }`}
                    >
                      <button
                        type="button"
                        onPointerDown={load}
                        onClick={(event) => toggleAccordion(item.slug, event.currentTarget)}
                        aria-expanded={isActive}
                        aria-controls={`qna-panel-${item.slug}`}
                        className="w-full flex justify-between items-center p-6 sm:p-8 text-left"
                      >
                        <div className="flex items-start gap-5 pr-4">
                          {/* 열면 뒤집혀 A 가 된다. 색과 뒤집기는 globals.css .ms-qa — 단추의 aria-expanded 를 따른다 */}
                          <span className="ms-qa flex-shrink-0 w-10 h-10">
                            <span>Q</span>
                            <span aria-hidden="true">A</span>
                          </span>
                          <h3
                            className={`text-lg sm:text-xl font-bold transition-colors leading-relaxed ${
                              isActive
                                ? "text-primary"
                                : "text-foreground group-hover:text-primary"
                            }`}
                          >
                            <Marked text={item.question} query={searchTerm} tools={tools} />
                          </h3>
                        </div>
                        <ChevronDown
                          className={`w-6 h-6 text-muted-foreground transition-transform duration-300 flex-shrink-0 ${
                            isActive
                              ? "rotate-180 text-primary"
                              : "group-hover:text-primary"
                          }`}
                        />
                      </button>

                      {/* 답변은 항상 DOM에 렌더하고 CSS로만 접는다 — FAQPage 구조화 데이터와 실콘텐츠 일치.
                          접힌 답은 inert 로 탭 순서·보조기기에서 뺀다(DOM 은 그대로, 클래스·배치 불변 — N2-app-pages-04). */}
                      <div
                        id={`qna-panel-${item.slug}`}
                        inert={!isActive}
                        className={`grid ${
                          isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden min-h-0">
                          <div className="px-6 pb-6 sm:px-8 sm:pb-8 pt-2 border-t border-border/50">
                            <div className={`space-y-8 ${fresh === item.slug ? "ms-answer" : ""}`}>
                              {/* Conclusion Box */}
                              <div data-key-point="" className="scroll-mb-6 p-6 bg-primary/5 rounded-2xl border border-primary/10 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-5">
                                  <GraduationCap className="w-24 h-24" />
                                </div>
                                <div className="flex gap-4 relative z-10">
                                  <span className="text-3xl">💡</span>
                                  <div>
                                    <p className="font-bold text-primary mb-2 text-sm uppercase tracking-wider">
                                      Key Point
                                    </p>
                                    <p className="text-foreground font-bold text-lg leading-relaxed">
                                      <PenText scene={fresh === item.slug ? "go" : ""}>{item.answer.conclusion}</PenText>
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Details */}
                              <div className="pl-2 sm:pl-4 border-l-2 border-border space-y-6">
                                <h4 className="font-bold text-foreground flex items-center gap-2 text-lg">
                                  <Sparkles className="w-5 h-5 text-primary" />
                                  상세 설명
                                </h4>
                                <ul className="space-y-4 text-muted-foreground">
                                  {item.answer.details.map((detail, i) => (
                                    <li
                                      key={i}
                                      dangerouslySetInnerHTML={{
                                        __html: detail,
                                      }}
                                      className="text-base leading-relaxed [&>strong]:text-foreground [&>strong]:font-bold [&>strong]:bg-secondary/50 [&>strong]:px-1 [&>strong]:rounded"
                                    />
                                  ))}
                                </ul>
                              </div>

                              {/* Tip */}
                              {item.answer.tip && (
                                <div className="p-5 bg-primary/10 rounded-2xl border border-primary/20">
                                  <p className="text-base">
                                    <span className="font-bold text-primary mr-2 flex items-center gap-2 mb-2">
                                      <Sparkles className="w-4 h-4" />
                                      알아두기
                                    </span>
                                    <span className="text-foreground/90 leading-relaxed block">
                                      {item.answer.tip}
                                    </span>
                                  </p>
                                </div>
                              )}

                              {/* Action Button */}
                              <div className="flex flex-col sm:flex-row gap-3">
                                <Link
                                  href={item.answer.action.href}
                                  className="group/btn flex items-center justify-center px-8 py-4 bg-foreground hover:bg-primary text-background hover:text-white font-bold rounded-2xl transition-all duration-300 gap-2 shadow-lg hover:shadow-primary/30 hover:-translate-y-1"
                                >
                                  {item.answer.action.text}
                                  <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                                </Link>
                                <Link
                                  href={`/qna/${item.slug}`}
                                  className="flex items-center justify-center px-6 py-4 bg-secondary text-foreground font-bold rounded-2xl border border-border hover:border-primary transition-colors gap-2"
                                >
                                  이 질문 전용 페이지 보기
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* 2번째 카테고리 그룹 뒤 중간 광고 — GUIDE_MID 는 이 페이지·qna/layout(PageFooterAds) 미사용 슬롯. 그룹 3개 이상일 때만 노출(2개면 하단 InArticleAd 와 연속 배치되므로 제외) — 전면 최적화 (운영자 지시 2026-09-02) */}
              {groupIdx === 1 && Object.keys(groupedByCategory).length > 2 && (
                <div className="mt-16 max-w-3xl mx-auto">
                  <GuideMidAd />
                </div>
              )}
            </div>
          ))}

          {/* 페이지 하단 광고 + 쿠팡.
              이 가드가 광고를 죽이던 원인은 가드 자체가 아니라 위의 죽은 칩 id
              ("4대보험 & 세금" — qnaData 에 없음)였다. 그 칩을 누른 세션은 항상
              0건이 되어 광고 2유닛이 함께 사라졌다. 칩 id 를 고쳤으므로 가드는
              이제 "정말로 검색 결과가 없는 화면"에서만 발동한다.
              가드를 없애면 아래 '검색 결과가 없습니다' 빈 화면 위에 광고가 남아
              콘텐츠 없는 지면에 광고를 붙이는 형태가 되므로 유지한다. */}
          {filteredData.length > 0 && (
            <div className="mt-16 max-w-3xl mx-auto">
              <InArticleAd />
              <CoupangBanner
                responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
              />
            </div>
          )}

          {filteredData.length === 0 && (
            <div data-ms-enter="new" className="text-center py-16 sm:py-24">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
                <HelpCircle className="w-9 h-9 text-muted-foreground" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-3">
                검색 결과가 없습니다
              </h3>
              <p className="text-lg text-muted-foreground">
                낱말을 짧게 줄여 보거나, 많이 찾는 말을 눌러 보세요.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {TRY_WORDS.map((word) => (
                  <button key={word} type="button" onClick={() => { setActiveCategory("전체"); setSearchTerm(word); }} className="ms-button ms-button-secondary text-sm">{word}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
