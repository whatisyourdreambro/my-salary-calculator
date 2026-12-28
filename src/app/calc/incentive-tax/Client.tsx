"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import LiveAnswer from "@/components/calc/LiveAnswer";
import WonField from "@/components/calc/WonField";
import Meter from "@/components/motion/Meter";
import Reels from "@/components/motion/Reels";
import { calcBonusNet } from "@/lib/bonusTaxCalc";

function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}

function parseInput(s: string): number {
  return Number(s.replace(/[^0-9]/g, "")) || 0;
}

// 조세특례제한법 §16의2 벤처기업 주식매수선택권 행사이익 비과세 한도 — 연 2억원
// (벤처기업별 누적 5억원, 2027-12-31 이전 부여분). 2023년 행사분부터 연 5,000만원에서
// 2억원으로 올랐다. 종전 코드는 옛 한도 5,000만원에 법에 없는 '초과분 20% 분리과세'를
// 붙였다 — 한도를 넘는 행사이익은 근로소득 등으로 합산 과세된다(2026-09-25 감사 CALC-11).
// 누적 5억원 한도는 연 단위 입력으로 추적할 수 없어 안내 문구로만 알린다.
export const VENTURE_OPTION_TAX_FREE_LIMIT = 200_000_000;

/**
 * 연봉 위에 추가 소득 amount 를 얹었을 때 늘어나는 세금 + 4대보험 (① 합산과세 경로).
 * 성과급 계산기 23종 공통 엔진(연간 결정세액 차이 + 4대보험 증가분) — 2026-09-25 A18 에서 종전
 * 인라인 '산출세액 차이 × 0.7(세액공제 ~30% 가정)'·하드코딩 요율을 대체했다(통합 시 B11 구조에 반영).
 */
function combinedCost(salary: number, amount: number): number {
  if (amount <= 0) return 0;
  return calcBonusNet(salary, amount).totalDeductions;
}

/**
 * ① 합산과세(일반 인센티브) vs ② 벤처 스톡옵션 비과세 특례(§16의2) 비교.
 * ②는 연 2억원까지 비과세, 초과분은 ①과 같은 합산(누진) 경로로 과세한다.
 */
export function compareIncentiveTax(salary: number, incentive: number) {
  const combinedTotal = combinedCost(salary, incentive);
  const combinedNet = incentive - combinedTotal;

  const taxFreeAmount = Math.min(incentive, VENTURE_OPTION_TAX_FREE_LIMIT);
  const taxedAmount = Math.max(0, incentive - VENTURE_OPTION_TAX_FREE_LIMIT);
  // 비과세분은 소득세·4대보험 대상 소득에서 빠지고, 초과분만 연봉에 합산된다
  const separateTotal = combinedCost(salary, taxedAmount);
  const separateNet = incentive - separateTotal;

  return {
    combinedNet,
    combinedTotal,
    combinedRate: incentive > 0 ? (combinedTotal / incentive) * 100 : 0,
    separateNet,
    separateTotal,
    separateRate: incentive > 0 ? (separateTotal / incentive) * 100 : 0,
    benefit: separateNet - combinedNet,
    taxFreeAmount,
    taxedAmount,
  };
}

export default function IncentiveClient() {
  const [salaryFmt, setSalaryFmt] = useState("80,000,000");
  const [incentiveFmt, setIncentiveFmt] = useState("30,000,000");

  const salary = parseInput(salaryFmt);
  const incentive = parseInput(incentiveFmt);

  const result = useMemo(() => compareIncentiveTax(salary, incentive), [salary, incentive]);

  const most = Math.max(result.combinedNet, result.separateNet, 1);

  return (
    <div className="space-y-5 mb-10">
      {/* 입력 */}
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 space-y-6">
        <WonField id="salary-input" label="연봉 (세전)" value={salaryFmt} onChange={setSalaryFmt} max={300_000_000} step={1_000_000} />
        <WonField id="incentive-input" label="인센티브 / 스톡옵션 행사이익 (세전)" value={incentiveFmt} onChange={setIncentiveFmt} max={500_000_000} step={5_000_000} strong />
      </div>

      {/* 결과 비교 — 두 막대는 같은 자로 잰다 */}
      <LiveAnswer to="incentive-first" label="합산과세 세후" text={`${fmt(result.combinedNet)}원`} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 합산과세 */}
        <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5">
          <p className="text-[13px] font-black leading-5 text-muted-blue">① 합산과세 (일반 인센티브)</p>
          <p id="incentive-first" className="scroll-mt-40 whitespace-nowrap text-3xl font-black leading-9 text-navy dark:text-canvas-50"><Reels text={`${fmt(result.combinedNet)}원`} /></p>
          <Meter value={result.combinedNet / most} color="var(--pay-pension)" className="my-1.5" />
          <p className="mb-3 text-xs font-bold text-muted-blue">{`공제 −${fmt(result.combinedTotal)}원 (${result.combinedRate.toFixed(1)}%)`}</p>
          <ul className="space-y-1 text-xs text-muted-blue dark:text-canvas-400">
            <li>• 누진세율 6~45% 적용</li>
            <li>• 4대보험 부과 (국민연금·건강·고용)</li>
            <li>• 일반 성과급·인센티브에 적용</li>
          </ul>
        </div>

        {/* 비과세 특례 */}
        <div className="rounded-2xl p-5 text-white" style={{ background: "linear-gradient(135deg, #0145F2 0%, #0D5BFF 100%)", boxShadow: "0 8px 32px #0145F230" }}>
          <p className="text-[13px] font-black leading-5 text-white/90">② 벤처 스톡옵션 비과세 특례</p>
          {/* data-on: 쪽을 열 때는 왼쪽 금액만 돈다(한꺼번에 움직이는 것은 열둘까지). 값이 바뀌면 둘 다 돈다 */}
          <p data-on="" className="whitespace-nowrap text-3xl font-black leading-9"><Reels text={`${fmt(result.separateNet)}원`} /></p>
          <Meter value={result.separateNet / most} color="#fff" className="my-1.5 !bg-white/25" />
          <p className="mb-3 text-xs font-bold text-white/90">{`공제 −${fmt(result.separateTotal)}원 (${result.separateRate.toFixed(1)}%)`}</p>
          <ul className="space-y-1 text-xs text-white/90">
            <li>• 연 2억원 비과세 (누적 5억원 한도)</li>
            <li>• 초과분 합산과세 (적격 시 과세이연 가능)</li>
            <li>• 벤처기업 임직원·요건 충족 시</li>
          </ul>
        </div>
      </div>

      {/* 차이 박스 */}
      {result.benefit > 0 && (
        <div className="rounded-2xl p-5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
          <p className="text-[13px] font-black text-emerald-700 dark:text-emerald-400 mb-1">
            비과세 특례 절세 효과
          </p>
          <p className="text-2xl font-black text-emerald-900 dark:text-emerald-200">
            +{fmt(result.benefit)}원
          </p>
          <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1">
            벤처 스톡옵션 비과세 특례를 받으면 합산과세 대비 위 금액만큼 더 받습니다.
          </p>
        </div>
      )}

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}
