// 가이드 보강 섹션 (2026-09-12 S3-4). src/lib/guides/supplements.ts 에 슬러그 항목이 있을 때만
// 본문과 같은 prose 스타일로 렌더한다. 서버 컴포넌트 — 브라우저로 가는 코드가 없다.
// ★ 배치 규칙: guides/layout.tsx 에서 PageFooterAds(레이아웃 푸터 광고 3개: HomeTopAd·InArticleAd·쿠팡) **뒤**에만.
//   page.tsx 에 두면 그 아래 오는 레이아웃 푸터 광고를 밀어낸다(2026-08-16 "광고 위 UI 삽입" 수익 사고 규칙 —
//   2026-09-12 첫 구현이 page.tsx 의 HomeTopAd 아래에 두었다가 로컬 빌드 HTML 순서 검사에서 잡혀 layout 으로 옮김).
// - 글을 고르는 곳은 병렬 라우트 src/app/guides/@below/[slug]/page.tsx 다(2026-12-25 WP-08). 전에는 layout 이 보강 맵 전체(약 65KB)를
//   클라이언트로 넘겨 모든 가이드 쪽이 다른 글의 보강까지 싣고 갔다. 여기에 맵을 props 로 넘기지 않는다.
// data-msy-module: layout.tsx 의 [data-msy-module] 클릭 위임 계측(guide_cta_click, position=모듈명)에 잡힌다.

import { fitPhoneTables } from "@/lib/phoneTables";
import { readingMarks } from "@/lib/readingMarks";
// 글 모양(guides/article.css)은 늘 함께 있는 가이드 쪽(GuidePageClient)이 부른다 — 여기서도 부르면 광고 아래 자리(@below)의 스타일 파일이 하나 더 생겨
// 첫 그림이 한 번 더 기다린다.

// GuidePageClient.tsx 의 PROSE_CLASS 와 동일 문자열(복제). 본문 prose 스타일을 바꾸면 두 곳을 같이 갱신할 것.
const PROSE_CLASS = `prose prose-lg max-w-none
 prose-headings:font-bold prose-headings:tracking-tight prose-headings:scroll-mt-28
 prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-6 prose-h2:pb-4 prose-h2:border-b prose-h2:border-border
 prose-h3:text-xl prose-h3:mt-8 prose-h3:text-foreground
 prose-p:text-muted-foreground prose-p:leading-8
 prose-strong:text-foreground prose-strong:font-bold
 prose-a:text-link prose-a:underline prose-a:underline-offset-4 prose-a:font-semibold
 prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-secondary/30 prose-blockquote:px-6 prose-blockquote:py-4 prose-blockquote:rounded-r-lg prose-blockquote:not-italic prose-blockquote:text-foreground
 prose-ul:list-disc prose-ul:pl-6 prose-li:marker:text-link prose-table:text-sm`;

const MAX_WIDTH_CLASS = { "3xl": "max-w-3xl", "4xl": "max-w-4xl" } as const;

interface GuideSupplementProps {
  /** 이 글의 보강 HTML(supplements.ts). 항목이 없는 글이면 아무것도 그리지 않는다. */
  html: string | undefined;
  /** 소속 layout 의 PageFooterAds 폭과 맞춘다(guides 는 3xl) */
  maxWidth?: keyof typeof MAX_WIDTH_CLASS;
}

export default function GuideSupplement({ html, maxWidth = "3xl" }: GuideSupplementProps) {
  if (!html) return null;

  return (
    <section
      data-msy-module="guide-supplement"
      aria-label="추가로 확인할 내용"
      className={`${MAX_WIDTH_CLASS[maxWidth]} mx-auto px-4 sm:px-6 lg:px-8 mt-4 mb-12`}
    >
      <div className={PROSE_CLASS} dangerouslySetInnerHTML={{ __html: readingMarks(fitPhoneTables(html, 32)) }} />
    </section>
  );
}
