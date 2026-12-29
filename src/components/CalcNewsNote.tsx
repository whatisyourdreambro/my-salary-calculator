"use client";

// 계산기 '마지막 광고 아래' 보도 요약 상자 (2026-10-09, 삼성전자 DS 특별성과급 세부안 10/7 보도 반영).
// ★ 배치 규칙: src/app/calc/layout.tsx 의 **맨 끝**(광고 블록 InArticleAd·쿠팡·HomeTopAd, 공유 fallback, FloatingShareBar 뒤)에만.
//   /calc 페이지는 본문 전부가 calc/layout 하단 광고 위에 있어서 page.tsx 에 두면 어디에 두든 그 광고를 밀어낸다
//   (2026-08-16 '광고 위 UI 삽입 금지' 수익 사고 규칙). 맨 끝이라 기존 형제 요소의 자동광고 CSS 경로(nth-child)도 바뀌지 않는다.
// - layout 에는 params 가 없어 usePathname 으로 경로를 고른다(GuideSupplement 와 같은 패턴). usePathname 은 서버 렌더에서도
//   동작하므로 프리렌더 HTML 에 문구가 들어간다. 맵에 없는 경로는 null — 다른 /calc 페이지의 DOM 은 그대로다.
// - ★공개 출처만(운영자 2026-10-08): 언론 보도 날짜·매체를 적고 사내 공지 표현은 쓰지 않는다. 출처 URL 은
//   src/lib/guides/semiconductor-bonus-news-2026-10.ts 머리 주석과 같은 기사들이다.
// - 노조 가정 추정과 계산기 값(370조원 입력 시)은 src/lib/__tests__/samsungDsNews1009.test.ts 가 모델 산출값과 맞는지 고정한다.
// - 글은 calc-after/data/<계산기>.ts 에 한 쪽씩 적고 calc-after/groups 의 세 묶음으로 나눠 그 쪽들에서만 받는다(2026-12-27). 종전에는 여덟 쪽의
//   글이 계산기 270여 쪽의 첫 스크립트에 모두 실렸다(링크 줄과 합쳐 8KB). 모든 글을 한꺼번에 보는 것은 calc-after/all.ts(시험·서버용).
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import NewsView from "@/components/calc-after/NewsView";
import type { AfterTexts } from "@/components/calc-after/texts";

/** 받은 묶음에서 그 쪽의 글을 골라 그린다 */
function pick(texts: Readonly<Record<string, AfterTexts>>) {
  return function Note({ slug }: { slug: string }) {
    const item = texts[slug]?.news;
    return item ? <NewsView item={item} /> : null;
  };
}
const Note = dynamic(() => import("@/components/calc-after/groups/bonus").then((m) => pick(m.default)));

/** 보도 요약이 있는 계산기 — 모두 bonus 묶음에 있다 */
export const CALC_NEWS_NOTE_SLUGS: ReadonlySet<string> = new Set([
  "doosan-enerbility-bonus",
  "gs-caltex-bonus",
  "hyundai-mobis-bonus",
  "posco-bonus",
  "s-oil-bonus",
  "samsung-biologics-bonus",
  "samsung-sdi-bonus",
  "sk-innovation-bonus",
]);

export default function CalcNewsNote() {
  const slug = usePathname()?.replace(/^\/calc\/|\/+$/g, "") ?? "";
  return CALC_NEWS_NOTE_SLUGS.has(slug) ? <Note slug={slug} /> : null;
}
