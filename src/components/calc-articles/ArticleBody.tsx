// 계산기 '마지막 광고 아래' 글의 겉모양 — 가이드 보강(GuideSupplement)과 같은 글 모양이다.
// 글은 두 가지다. 숫자가 바뀌지 않는 글은 html 문자열로, 봉급표처럼 자료가 바뀌면 숫자도 바뀌는 글은 children 으로 넘긴다
// (civil-servant-net-pay.tsx 는 렌더할 때 표를 셈한다).
// 표의 휴대폰용 클래스(ms-tight-table 등)는 미리 달아 둔다(calcArticles.test.ts 가 fitPhoneTables 결과와 같은지 본다).
// 형광펜과 표의 막대, 줄 복사는 가이드와 같은 도구다(readingMarks·TableTools).
import type { ReactNode } from "react";
import TableTools from "@/components/TableTools";
import LateScenes from "@/components/motion/LateScenes";
import { readingMarks } from "@/lib/readingMarks";
import "@/components/guides/article.css";

const PROSE_CLASS = `prose prose-lg max-w-none
 prose-headings:font-bold prose-headings:tracking-tight prose-headings:scroll-mt-28
 prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-6 prose-h2:pb-4 prose-h2:border-b prose-h2:border-border
 prose-h3:text-xl prose-h3:mt-8 prose-h3:text-foreground
 prose-p:text-muted-foreground prose-p:leading-8
 prose-strong:text-foreground prose-strong:font-bold
 prose-a:text-link prose-a:underline prose-a:underline-offset-4 prose-a:font-semibold
 prose-ul:list-disc prose-ul:pl-6 prose-li:marker:text-link prose-table:text-sm`;

type ArticleBodyProps = { html: string; children?: never } | { html?: never; children: ReactNode };

export default function ArticleBody({ html, children }: ArticleBodyProps) {
  return (
    <section data-msy-module="calc-article" aria-label="자세한 설명" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
      {html === undefined ? (
        <div className={PROSE_CLASS}>{children}</div>
      ) : (
        <div className={PROSE_CLASS} dangerouslySetInnerHTML={{ __html: readingMarks(html) }} />
      )}
      <LateScenes />
      <TableTools />
    </section>
  );
}
