// 공안업무 공무원(교정·형사법무·출입국관리 등)의 전체 호봉표 — 공무원보수규정 별표 4 원문(src/lib/securityPayFull.ts).
// 마지막 광고 아래에만 두고 처음에는 접어 둔다. 새해 봉급표가 공포되면 자료 파일을 새로 만들 때 저절로 새 연도가 된다.
import { ArrowRight } from "lucide-react";
import PayStepTable from "@/components/PayStepTable";
import { GENERAL_PAY_FULL_2026, payAt } from "@/lib/payTablesFull2026";
import { SECURITY_PAY_FULL, SECURITY_RANKS } from "@/lib/securityPayFull";

export const SECURITY_PAY_YEAR = Math.max(...Object.keys(SECURITY_PAY_FULL).map(Number));
const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
/** 별표 4 의 칸은 1급부터, 화면은 9급부터 */
const FROM_NINTH = [...SECURITY_RANKS].reverse();

export default function SecurityPayFullTable() {
  const { grid } = SECURITY_PAY_FULL[SECURITY_PAY_YEAR]!;
  const pay = (hobong: number, grade: (typeof SECURITY_RANKS)[number]) => grid[hobong - 1][SECURITY_RANKS.indexOf(grade)]!;
  const rows = (from: number, to: number) =>
    grid.map((row, index) => [index + 1, ...FROM_NINTH.slice(from, to).map((grade) => row[SECURITY_RANKS.indexOf(grade)])]).filter((row) => row.slice(1).some((value) => value !== null));
  // 일반직 표의 칸은 9급이 1번이다. 같은 해끼리만 견준다
  const general = SECURITY_PAY_YEAR === 2026 ? { ninth: payAt(GENERAL_PAY_FULL_2026, 1, 1), seventh: payAt(GENERAL_PAY_FULL_2026, 1, 3) } : null;
  return (
    <details id="security-full-table" className="group mb-12 scroll-mt-24 rounded-3xl border border-canvas-200 bg-white">
      <summary className="flex cursor-pointer items-center justify-between gap-3 p-5 text-base font-black text-navy sm:px-8 sm:py-6">
        공안직 봉급표 전체 보기 (교정·형사법무·출입국)
        <ArrowRight className="h-4 w-4 shrink-0 text-electric transition-transform group-open:rotate-90" />
      </summary>
      <div className="px-5 pb-6 sm:px-8 sm:pb-8">
        <p className="mb-5 text-sm leading-7 text-muted-blue">
          공안업무를 하는 공무원은 일반직과 다른 봉급표를 씁니다. {SECURITY_PAY_YEAR}년 7급 1호봉은 월 {won(pay(1, "7급"))}, 9급 1호봉은 {won(pay(1, "9급"))}입니다.
          {general && ` 일반직과 견주면 7급 1호봉은 ${won(pay(1, "7급") - general.seventh)} 많고, 9급 1호봉은 ${pay(1, "9급") === general.ninth ? "같습니다" : `${won(pay(1, "9급") - general.ninth)} 많습니다`}.`}{" "}
          교정·보호·형사법무·출입국관리·철도경찰직과 중대범죄수사청 수사관, 대통령경호처 경호 업무, 법원사무직·등기사무직 등이 해당하고, 4급부터는 그 업무를 직접 할 때만 해당합니다.
        </p>
        <div className="space-y-8">
          <PayStepTable caption={`${SECURITY_PAY_YEAR}년 공안직 9급~5급`} columns={FROM_NINTH.slice(0, 5)} rows={rows(0, 5)} regionLabel="공안직 봉급표 9급~5급 전체 (가로 스크롤)" minWidthClass="min-w-[520px]" />
          <PayStepTable caption={`${SECURITY_PAY_YEAR}년 공안직 4급~1급`} columns={FROM_NINTH.slice(5)} rows={rows(5, 9)} regionLabel="공안직 봉급표 4급~1급 전체 (가로 스크롤)" minWidthClass="min-w-[440px]" />
        </div>
        <p className="mt-4 text-xs leading-6 text-faint-blue">
          수당을 뺀 월 봉급이고 단위는 원입니다. 출처:{" "}
          <a href="https://www.law.go.kr/법령별표서식/(공무원보수규정,별표4)" target="_blank" rel="noopener noreferrer" className="font-bold text-electric hover:underline">공무원보수규정 별표 4</a>
          {" "}({SECURITY_PAY_FULL[SECURITY_PAY_YEAR]!.amended.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일")} 개정), 적용 대상은 별표 1.
        </p>
      </div>
    </details>
  );
}
