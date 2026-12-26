// 연봉 통계의 기준과 출처 — 국세청 자료를 쓰는 쪽이 같은 글을 쓴다.
import type { ReactNode } from "react";
import { NON_TAXABLE_MEAL_MANWON, OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";

const { year, filers, source, sourceHref } = OFFICIAL_WAGE_STATS;

export const MODS_SOURCE = {
  name: "국가데이터처 2024년 임금근로일자리 소득(보수) 결과(2024년 12월, 2026-02-23 발표)",
  href: "https://mods.go.kr/board.es?act=view&bid=11113&list_no=443648&mid=a10301030500",
} as const;

export function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">{children}</a>;
}

/** 누구를 셌고 급여가 무슨 뜻인지, 평균·비율은 우리가 나눈 값이라는 것을 한 번만 적는다 */
export default function WageSource({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`text-xs leading-6 text-muted-blue ${className}`}>
      <p>{`${year}년 귀속 연말정산을 회사가 신고한 ${filers.toLocaleString("ko-KR")}명의 통계입니다. 그해 몇 달만 일한 사람도 들어 있고, 두 회사의 급여를 합쳐 신고하지 않은 사람은 두 번 셀 수 있습니다. 일용근로자는 빠집니다. 총급여는 세금을 떼기 전 한 해 급여에서 식대 같은 비과세를 뺀 금액이고, 평균과 비율은 발표된 합계를 나눠 셈했습니다.`}</p>
      {children}
      <p>출처: <SourceLink href={sourceHref}>{source}</SourceLink></p>
    </div>
  );
}

/** 식대 가정 한 줄 */
export const MEAL_NOTE = `연봉에 비과세 식대 월 20만원(연 ${NON_TAXABLE_MEAL_MANWON}만원)이 들어 있다고 보고, 그만큼 뺀 총급여로 견줬습니다.`;
