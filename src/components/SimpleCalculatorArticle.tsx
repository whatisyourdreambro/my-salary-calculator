// src/components/SimpleCalculatorArticle.tsx
//
// 간이 계산기(202종)의 움직이지 않는 부분 — 이동 경로·제목과, 공유 패널 아래의 링크·설명·공식·FAQ·유의사항·관련 계산기·출처 (2026-12-27).
// 종전에는 SimpleCalculatorView(클라이언트) 안에 있어, 글과 구조화 데이터 도구(기관 보수표까지 물려 8KB)가 202쪽의 첫 스크립트에 실렸다.
// 이제 서버에서 그려 SimpleCalculatorView 의 header·children 으로 넘긴다. 마크업과 순서, 광고 두 개(GuideMidAd·InArticleAd)의 자리는 종전 그대로다.
import Link from "@/components/AppLink";
import { ArrowRight, AlertTriangle, HelpCircle, Sigma } from "lucide-react";
import type { ClientCalculatorDef } from "@/lib/simpleCalculators/types";
import { GuideMidAd, InArticleAd } from "./AdPlacement";
import Breadcrumbs from "./Breadcrumbs";
import FavoritesButton from "./FavoritesButton";
import JsonLd from "./JsonLd";
import TextWithPaths, { withoutPaths } from "@/components/TextWithPaths";
import { faqLd } from "@/lib/structuredData";

export function SimpleCalculatorHeader({ calc }: { calc: ClientCalculatorDef }) {
 return (
 <>
 <Breadcrumbs path={`/calc/${calc.slug}`} leafName={calc.title} className="mb-6" />
 <header data-ms-enter="each" className="mb-8 border-b border-border pb-7">
 {/* 즐겨찾기는 분류 줄 오른쪽 빈자리에 — 따로 한 줄(58px)을 쓰던 것을 줄였다(2026-12-27) */}
 <div className="relative">
 <p className="ms-eyebrow mb-3 pr-14">
 {calc.categoryLabel}
 </p>
 <FavoritesButton variant="icon" path={`/calc/${calc.slug}`} title={calc.title} className="absolute -top-3 right-0 border border-canvas bg-white shadow" />
 </div>
 <h1 className="ms-title mb-4">
 {calc.heading ?? calc.title}
 </h1>
 <p className="ms-description max-w-2xl">
 {calc.lead ?? calc.description}
 </p>
 </header>
 </>
 );
}

export default function SimpleCalculatorArticle({ calc }: { calc: ClientCalculatorDef }) {
 return (
 <>
 {/* 결과 직후 다음 단계 한 줄 — 광고(CalcResultAd)·공유 패널 아래. 종전에는 첫 내부 링크가 광고 3개·섹션 9개
     아래(관련 계산기)라 결과만 보고 떠나는 방문이 다음 페이지로 이어지지 않았다 (2026-09-11 NAV-01/SI-03).
     정밀 계산기(같은 의도의 /tools·전용 페이지)가 있으면 첫 핀으로 둔다. 광고 위로 올리지 말 것. */}
 {(calc.precisionTwin || (calc.relatedCards && calc.relatedCards.length > 0)) && (
 <nav aria-label="다음 계산기" data-msy-module="calc-next-pins" className="mb-6 flex flex-wrap gap-2">
 {calc.precisionTwin && (
 <Link href={calc.precisionTwin.href} className="inline-flex min-h-11 items-center gap-1 rounded-full bg-electric px-4 text-sm font-bold text-white hover:bg-electric/90">
 {calc.precisionTwin.title}
 <ArrowRight className="h-4 w-4" aria-hidden="true" />
 </Link>
 )}
 {(calc.relatedCards ?? []).slice(0, calc.precisionTwin ? 2 : 3).map((rel) => (
 <Link key={rel.slug} href={`/calc/${rel.slug}`} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground hover:border-electric hover:text-electric">
 {rel.title}
 <ArrowRight className="h-4 w-4" aria-hidden="true" />
 </Link>
 ))}
 </nav>
 )}

 {calc.explanation && (
 <section className="ms-surface ms-panel mb-6">
 <h2 className="mb-4 text-xl font-bold text-foreground">계산 방식</h2>
 {/* calc-explanation: page.tsx speakable 셀렉터가 가리키는 클래스 (DOM 에 없던 문제, 2026-09-11) */}
 <p className="calc-explanation whitespace-pre-line text-base leading-7 text-muted-foreground">
 <TextWithPaths text={calc.explanation} />
 </p>
 {/* details: S3-1 장문 본문 — explanation(메타 스니펫에 쓰임)은 두고 그 아래에 이어 붙인다. 새 섹션·광고 이동 없음. */}
 {calc.details && (
 <p className="calc-details mt-4 whitespace-pre-line text-base leading-7 text-muted-foreground">
 <TextWithPaths text={calc.details} />
 </p>
 )}
 </section>
 )}

 {/* 계산 방식 ↔ 공식 사이 — 이 페이지에서 유일하게 GUIDE_MID 슬롯 미사용이었음 (Phase 1) */}
 {calc.explanation && <GuideMidAd />}

 {calc.formula && (
 <section className="ms-surface ms-panel mb-6">
 <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-foreground">
 <Sigma className="w-4 h-4 text-electric" />
 계산 공식
 </h2>
 {/* whitespace-pre-line: 42종의 공식 문자열에 줄바꿈이 있는데 한 줄로 뭉개지던 문제 (2026-09-11) */}
 <code className="block overflow-x-auto whitespace-pre-line rounded-xl border border-border bg-secondary p-4 text-sm leading-7 text-foreground">
 {calc.formula}
 </code>
 </section>
 )}

 {calc.faqs && calc.faqs.length > 0 && (
 <>
 <JsonLd
 data={faqLd(
 calc.faqs.map((f) => ({ question: f.q, answer: withoutPaths(f.a) }))
 )}
 />
 {/* FAQ 직전 추가 광고 — 결과~FAQ 사이 viewability 최상위 */}
 <InArticleAd />
 <section className="ms-surface ms-panel mb-6">
 <h2 className="mb-5 flex items-center gap-2 text-xl font-bold text-foreground">
 <HelpCircle className="w-4 h-4 text-electric" />
 자주 묻는 질문
 </h2>
 <div className="space-y-3">
 {calc.faqs.map((item) => (
 <details
 key={item.q}
 className="group rounded-xl border border-border bg-background px-4"
 >
 <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-4 text-base font-semibold text-foreground">
 <span>{item.q}</span>
 <ArrowRight className="w-4 h-4 text-electric flex-shrink-0 mt-0.5 transition-transform group-open:rotate-90" />
 </summary>
 <p className="faq-answer whitespace-pre-line border-t border-border py-4 text-base leading-7 text-muted-foreground">
 <TextWithPaths text={item.a} />
 </p>
 </details>
 ))}
 </div>
 </section>
 </>
 )}

 {calc.caveats && calc.caveats.length > 0 && (
 <section className="ms-status-warning mb-6 rounded-2xl p-5 sm:p-6">
 <h2 className="mb-3 flex items-center gap-2 text-xl font-bold">
 <AlertTriangle className="w-4 h-4" />
 유의사항
 </h2>
 <ul className="space-y-2 text-base leading-7">
 {calc.caveats.map((item, idx) => (
 <li key={idx} className="flex gap-2">
 <span className="font-bold" aria-hidden="true">·</span>
 <span><TextWithPaths text={item} /></span>
 </li>
 ))}
 </ul>
 </section>
 )}

 {calc.relatedCards && calc.relatedCards.length > 0 && (
 <section className="ms-surface ms-panel mb-6">
 <h2 className="mb-4 text-xl font-bold text-foreground">관련 계산기</h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 {calc.relatedCards.map((rel) => (
 <Link
 key={rel.slug}
 href={`/calc/${rel.slug}`}
 className="ms-surface ms-interactive group flex items-start gap-3 p-4"
 >
 <ArrowRight className="w-4 h-4 text-electric flex-shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
 <div>
 <p className="text-base font-semibold text-foreground">
 {rel.title}
 </p>
 <p className="mt-1 text-sm leading-6 text-muted-foreground">
 {rel.description}
 </p>
 </div>
 </Link>
 ))}
 </div>
 </section>
 )}
 {calc.sources && calc.sources.length > 0 && (
 <section className="ms-surface ms-panel mb-6" aria-labelledby="calc-sources-heading">
 <h2 id="calc-sources-heading" className="mb-3 text-xl font-bold text-foreground">공식 계산방법 참고</h2>
 <p className="mb-4 text-sm leading-6 text-muted-foreground">계산에 사용한 개념과 기준을 원문에서 확인할 수 있습니다.</p>
 <ul className="space-y-3">
 {calc.sources.map((source) => (
 <li key={source.url}>
 <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-link underline underline-offset-4">
 {source.title}<span className="sr-only"> (새 창)</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
 </a>
 </li>
 ))}
 </ul>
 </section>
 )}
 </>
 );
}
