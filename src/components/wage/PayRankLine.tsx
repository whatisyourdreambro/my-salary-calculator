// "이 연봉은 상위 몇 %" 한 줄과 순위 계산기·나이별 평균 링크 — 회사·직업·업계 쪽의 마지막 광고 아래. 서버에서만 그린다.
import Link from "@/components/AppLink";
import { OFFICIAL_WAGE_STATS, grossTopPercent, salaryTopPercent, topPercentLabel } from "@/data/officialWageStats";
import { formatManwonKorean } from "@/lib/manwonFormat";

interface PayRankLineProps {
  /** 금액 앞에 적는 말 — 누구의 금액이고 추정인지까지. "삼성전자 직원 평균 급여", "간호사 평균 연봉(자체 참고값)" */
  label: string;
  manwon: number;
  /** gross = 비과세를 뺀 급여(공시·통계의 평균), salary = 비과세 식대가 들어 있는 연봉 */
  basis: "gross" | "salary";
  className?: string;
}

export default function PayRankLine({ label, manwon, basis, className = "" }: PayRankLineProps) {
  const link = "font-bold text-electric underline underline-offset-4";
  const top = basis === "gross" ? grossTopPercent(manwon) : salaryTopPercent(manwon);
  return (
    <p className={`text-sm leading-7 text-muted-blue ${className}`}>
      {`${label} ${formatManwonKorean(manwon)}은 전체 근로자 가운데 상위 ${topPercentLabel(top)}입니다(국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속${basis === "salary" ? ", 식대 포함" : ""}). `}
      <Link href="/fun/salary-rank" className={link}>내 연봉은 상위 몇 %</Link>{" · "}
      <Link href="/career-stages-2026" className={link}>나이별 평균 연봉</Link>
    </p>
  );
}
