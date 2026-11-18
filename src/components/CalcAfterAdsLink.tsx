"use client";

// /calc/* 페이지별 '마지막 광고 아래' 정적 링크 줄·공식 기준표·장문 본문 (10월 S18 9815d0bb5 → f68e4d01f → 028711270 의 최종 모양,
// 2026-11-18 R5 AFTERADS 재착지 — RL-29·RL-30·RL-31·RL-32).
// ★ 배치 규칙: calc/layout.tsx 의 광고 블록(InArticleAd·쿠팡·HomeTopAd), 공유 fallback, FloatingShareBar, CalcNewsNote 뒤,
//   TopicNextSteps 앞에만 둔다. /calc 페이지는 본문 전부가 calc/layout 하단 광고 위에 있어서 page.tsx 에 두면 어디에 두든 그 광고를
//   밀어낸다(2026-08-16 "광고 위 UI 삽입" 규칙). 클래스·id 를 가진 기존 형제의 자동광고 CSS 경로는 바뀌지 않는다.
// - layout 에는 params 가 없어 usePathname 으로 경로를 고른다(CalcNewsNote·TopicNextSteps 와 같은 패턴).
//   usePathname 은 서버 렌더에서도 동작하므로 프리렌더 HTML 에 <a href>·<table>·본문이 들어간다 → 크롤러가 읽을 수 있다.
// - 항목이 없는 경로는 null — 다른 /calc 페이지의 DOM 은 그대로다(r5AfterAdsBodies.test.ts 가 고정).
// - data-msy-module="calc-after-ads"(링크 줄)·"calc-after-ads-facts"(기준표): 루트 InternalLinkTracker 의 클릭 위임 계측
//   (guide_cta_click, position=모듈 id). internalLinkModules.test.ts 에 등재돼 있다.
// - 대상 URL 은 존재·URL 원장 사이트맵 등재·redirect 출처 아님을 r5AfterAds*.test.ts 가 고정한다.
// - 기준표 수치는 같은 페이지 계산기 compute 와 같은 값, 또는 opActuals(DART) 값이다. 이 파일은 'use client' 라
//   src/lib/bonusHome/opActuals.ts 를 import 하지 않고(psData 까지 /calc 공용 청크에 실림) 리터럴로 적는다 —
//   테스트가 toTril1(opActuals) 와 같은지 고정한다.
// - 장문 본문(G7, H1 14종)은 afterAdsBodies.ts 를 next/dynamic 청크로만 받는다 — 여기서 정적 import 하면 /calc 전 페이지 layout 청크에 실린다.
// - ★ 문구 규칙: 성과급 사실은 보도·뉴스룸·DART 만, '(매체 보도 기준)'을 붙인다. 국회 표결 전 정부안(월세 한도·종부세·중소기업 감면 연장)
//   줄은 여기 두지 않는다 — 표결 다음 날 묶음(RL-21)의 몫이다. '올해·내년·작년'처럼 해가 바뀌면 틀리는 말 대신 연도를 적는다.
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import Link from "@/components/AppLink";
import { CALC_AFTER_ADS_BODY_SLUGS } from "@/lib/simpleCalculators/afterAdsBodySlugs";

const CalcAfterAdsBody = dynamic(() => import("@/components/CalcAfterAdsBody"));
const BODY_SLUGS: ReadonlySet<string> = new Set(CALC_AFTER_ADS_BODY_SLUGS);

export interface CalcAfterAdsLinkItem {
  before: string;
  href: string;
  label: string;
  after: string;
}

/** 마지막 광고 아래 공식 기준표(원출처 수치 그대로, JSON-LD 없음) */
export interface CalcAfterAdsFacts {
  title: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  note?: string;
  source: { label: string; url: string };
}

/** 현재 경로(끝 슬래시 없음) → 링크 줄(위에서 아래 순서) */
export const CALC_AFTER_ADS_LINKS: ReadonlyMap<string, readonly CalcAfterAdsLinkItem[]> = new Map<string, readonly CalcAfterAdsLinkItem[]>([
]);

/** 현재 경로(끝 슬래시 없음) → 공식 기준표 */
export const CALC_AFTER_ADS_FACTS: ReadonlyMap<string, CalcAfterAdsFacts> = new Map<string, CalcAfterAdsFacts>([
]);

function keyOf(pathname: string | null | undefined): string | null {
  if (!pathname) return null;
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

export function calcAfterAdsLinkFor(pathname: string | null | undefined): readonly CalcAfterAdsLinkItem[] | null {
  const key = keyOf(pathname);
  return key ? CALC_AFTER_ADS_LINKS.get(key) ?? null : null;
}

export function calcAfterAdsFactsFor(pathname: string | null | undefined): CalcAfterAdsFacts | null {
  const key = keyOf(pathname);
  return key ? CALC_AFTER_ADS_FACTS.get(key) ?? null : null;
}

/** 마지막 광고 아래 장문 본문이 있는 간이 계산기면 그 슬러그, 아니면 null (afterAdsBodySlugs.ts 14종) */
export function calcAfterAdsBodySlugFor(pathname: string | null | undefined): string | null {
  const key = keyOf(pathname);
  if (!key || !key.startsWith("/calc/")) return null;
  const slug = key.slice("/calc/".length);
  return BODY_SLUGS.has(slug) ? slug : null;
}

export default function CalcAfterAdsLink() {
  const pathname = usePathname();
  const items = calcAfterAdsLinkFor(pathname);
  const facts = calcAfterAdsFactsFor(pathname);
  const bodySlug = calcAfterAdsBodySlugFor(pathname);
  if (!items && !facts && !bodySlug) return null;

  // 폭은 calc/layout 광고 블록(max-w-4xl·같은 좌우 여백)과 맞춘다. 클래스는 모두 기존 사용분.
  return (
    <>
      {facts && (
        <section
          data-msy-module="calc-after-ads-facts"
          aria-label={facts.title}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10"
        >
          <h2 className="mb-3 text-lg font-bold text-foreground">{facts.title}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {facts.columns.map((col) => (
                    <th key={col} scope="col" className="py-2 pr-3 text-left font-semibold text-foreground">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {facts.rows.map((row) => (
                  <tr key={row[0]} className="border-b border-border">
                    {row.map((cell, i) =>
                      i === 0 ? (
                        <th key={i} scope="row" className="py-2 pr-3 text-left font-semibold text-foreground">
                          {cell}
                        </th>
                      ) : (
                        <td key={i} className="py-2 pr-3 text-muted-foreground tabular-nums">
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {facts.note && <p className="mt-3 text-sm leading-relaxed text-faint">{facts.note}</p>}
          <p className="mt-2 text-sm leading-relaxed text-faint">
            출처:{" "}
            <a href={facts.source.url} target="_blank" rel="noopener noreferrer" className="underline">
              {facts.source.label}
            </a>
          </p>
        </section>
      )}
      {items?.map((item) => (
        <p
          key={item.href}
          data-msy-module="calc-after-ads"
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-sm leading-relaxed text-faint"
        >
          {item.before}
          <Link href={item.href} className="font-bold text-primary hover:underline">
            {item.label}
          </Link>
          {item.after}
        </p>
      ))}
      {/* 장문 본문은 맨 끝(기준표·링크 줄 뒤) */}
      {bodySlug && <CalcAfterAdsBody slug={bodySlug} />}
    </>
  );
}
