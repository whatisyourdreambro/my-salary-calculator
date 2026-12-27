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
// - 글은 calc-after/data/<계산기>.ts 에 한 쪽씩 나눠 두고 그 쪽에서만 받는다(2026-12-27). 종전에는 여덟 쪽의 글이 계산기 270여 쪽의
//   첫 스크립트에 모두 실렸다(링크 줄과 합쳐 8KB). 모든 글을 한꺼번에 보는 것은 calc-after/all.ts(시험·서버용).
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { ComponentProps, ComponentType } from "react";
import NewsView from "@/components/calc-after/NewsView";

/** 받은 글을 들고 있는 컴포넌트 */
function note(item: ComponentProps<typeof NewsView>["item"]) {
  return function Note() { return <NewsView item={item} />; };
}

export const CALC_NEWS_NOTE_SLOTS: Readonly<Record<string, ComponentType>> = {
  "/calc/s-oil-bonus": dynamic(() => import("@/components/calc-after/data/s-oil-bonus").then((m) => note(m.news))),
  "/calc/samsung-biologics-bonus": dynamic(() => import("@/components/calc-after/data/samsung-biologics-bonus").then((m) => note(m.news))),
  "/calc/hyundai-mobis-bonus": dynamic(() => import("@/components/calc-after/data/hyundai-mobis-bonus").then((m) => note(m.news))),
  "/calc/gs-caltex-bonus": dynamic(() => import("@/components/calc-after/data/gs-caltex-bonus").then((m) => note(m.news))),
  "/calc/sk-innovation-bonus": dynamic(() => import("@/components/calc-after/data/sk-innovation-bonus").then((m) => note(m.news))),
  "/calc/posco-bonus": dynamic(() => import("@/components/calc-after/data/posco-bonus").then((m) => note(m.news))),
  "/calc/doosan-enerbility-bonus": dynamic(() => import("@/components/calc-after/data/doosan-enerbility-bonus").then((m) => note(m.news))),
  "/calc/samsung-sdi-bonus": dynamic(() => import("@/components/calc-after/data/samsung-sdi-bonus").then((m) => note(m.news))),
};

export default function CalcNewsNote() {
  const pathname = usePathname();
  const Note = pathname ? CALC_NEWS_NOTE_SLOTS[pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname] : undefined;
  return Note ? <Note /> : null;
}
