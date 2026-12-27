import type { CSSProperties, ReactNode } from "react";
import Link from "@/components/AppLink";
import { ArrowRight } from "lucide-react";
import type { GuideCardMeta } from "@/lib/guidesData";
import { formatGuideDate, getGuideModifiedDate } from "@/lib/guideDates";

/** 분류마다 그림과 색(--chart-N) — 똑같아 보이던 카드를 한눈에 가른다. 그림은 목록 위 분류 칩과 같다 */
const LOOKS: Readonly<Record<string, readonly [picture: string, chart: number]>> = {
  연봉: ["💰", 1], 세금: ["💸", 5], 투자: ["📈", 3], 주식: ["📊", 4], 부동산: ["🏠", 2], 커리어: ["🚀", 4], 기초: ["🌱", 3],
  Salary: ["💰", 1], Tax: ["💸", 5], Investing: ["📈", 3], Stocks: ["📊", 4], RealEstate: ["🏠", 2], Career: ["🚀", 4], Basics: ["🌱", 3],
};

export default function GuideListingCard({ guide, locale = "ko", featured = false, mark, lit }: {
  guide: GuideCardMeta; locale?: "ko" | "en"; featured?: boolean;
  /** 찾는 동안 제목과 설명에서 친 말을 짚는다 */
  mark?: (text: string) => ReactNode;
  /** 글자를 칠 때마다 0 과 1 을 오가면 짚은 글자가 한 번 빛난다(globals.css [data-lit]) */
  lit?: number;
}) {
  const english = locale === "en";
  const date = getGuideModifiedDate(guide);
  const category = english && guide.category === "RealEstate" ? "Housing & Loans"
    : english && guide.category === "Tax" ? "Tax & Insurance" : guide.category;
  const Heading = featured ? "h2" : "h3";
  const look = LOOKS[guide.category];
  return <article data-lit={lit} className={featured ? "mb-10" : "h-full"}>
    <Link href={`${english ? "/en" : ""}/guides/${guide.slug}`} className={`ms-surface ms-interactive group flex h-full flex-col ${featured ? "p-6 sm:p-9" : "p-4 sm:p-5"}`}>
      {/* 여백을 줄여 한 화면에 카드가 더 보이게 한다. 640px 부터는 설명을 두 줄까지만 — 최신순 앞 카드의 설명이 길어져도
          여섯째 카드 뒤 광고가 종전보다 내려가지 않는다(1,123폭 비교, 2026-12-25) */}
      <div className={`mb-2 flex flex-wrap items-center gap-x-2 text-sm ${featured ? "sm:mb-4" : "sm:mb-3"}`}>
        {look && <span aria-hidden="true" className="ms-cat" style={{ "--c": `var(--chart-${look[1]})` } as CSSProperties}>{look[0]}</span>}
        {featured && <span className="font-semibold text-link">{english ? "Latest guide" : "최근 가이드"}</span>}
        <span className="text-muted-foreground">{category}</span>
        {/* 글 쪽 머리의 'N분 분량'과 같은 셈(본문 1,000자에 1분). 영어 글은 낱말 수로 세므로 여기서는 적지 않는다 */}
        {!english && <span className="ml-auto text-[13px] tabular-nums text-muted-foreground">{`${Math.ceil(guide.contentChars / 1000)}분 분량`}</span>}
      </div>
      <Heading className={`${featured ? "max-w-4xl text-2xl sm:text-3xl" : "text-xl"} font-bold leading-snug tracking-tight text-foreground`}>{mark ? mark(guide.title) : guide.title}</Heading>
      <p className={`mt-2 flex-grow leading-6 text-muted-foreground ${featured ? "max-w-3xl text-base sm:mt-3 sm:leading-7" : "text-sm sm:line-clamp-2"}`}>{mark ? mark(guide.description) : guide.description}</p>
      <div className={`mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-sm ${featured ? "sm:mt-6 sm:pt-4" : "sm:mt-4"}`}>
        <span className="text-muted-foreground">{date !== guide.publishedDate ? (english ? "Updated " : "수정 ") : (english ? "Published " : "발행 ")}<time dateTime={date}>{formatGuideDate(date, locale)}</time></span>
        <span className="inline-flex items-center gap-2 font-semibold text-link">{english ? "Read guide" : "가이드 읽기"}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" /></span>
      </div>
    </Link>
  </article>;
}
