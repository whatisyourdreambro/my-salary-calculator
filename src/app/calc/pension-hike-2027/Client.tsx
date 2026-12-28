"use client";

// 국민연금 인상(2026 9.5%→2027 10.0%) 월급 영향 계산 — 검증값 2026-08-30:
// 근로자 부담 2026년 4.75% → 2027년 5.0% (연금개혁법 법정 스케줄, 매년 +0.25%p,
// 2033년 총 13% 도달). 기준소득월액 상한 659만·하한 41만 (2026-07~2027-06 적용,
// 2027-07 재조정 예정 — 조정폭 미정).

import { useState } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import { INSURANCE_RATES_2026, PENSION_BASE_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import NumberInput from "@/components/NumberInput";
import AnswerHead from "@/components/calc/AnswerHead";
import Slider from "@/components/calc/Slider";
import Meter from "@/components/motion/Meter";
import { calculatePensionHike } from "@/lib/pensionHike";
import { pctLabel } from "@/config/currentRates";
import { readBack, room } from "@/lib/moneyWords";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";

// 2026 요율·상하한은 정본(taxConstants2026)에서 가져온다 — verify:tax 게이트(정본 밖 리터럴 금지).
// 2026-08-30 신설 이후 리터럴 하드코딩으로 CI verify:tax 가 매 푸시 실패하던 원인(2026-09-05 수정).
const RATE_2026 = INSURANCE_RATES_2026.NATIONAL_PENSION;
const RATE_2027 = INSURANCE_RATES_2027.NATIONAL_PENSION; // 2027-01-01 법정 스케줄(연금개혁법) — 2027 정본(2026-09-25 N3 신설)
const BASE_CAP = PENSION_BASE_2026.MAX_MONTHLY; // 기준소득월액 상한 (2026-07~2027-06)
const BASE_FLOOR = PENSION_BASE_2026.MIN_MONTHLY; // 하한

const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");

export default function PensionHikeClient() {
  const [salaryFmt, setSalaryFmt] = useState("3,500,000");

  const r = calculatePensionHike(salaryFmt);
  const salary = Number(salaryFmt.replace(/,/g, "")) || 0, said = readBack(salary, "원");
  const measurement = useCalculatorMeasurement({ calcType: "pension-hike-2027", valid: r !== null, resultKey: salaryFmt });

  return (
    <div className="space-y-5 mb-10">
      <div {...measurement.inputProps} className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6">
        <label htmlFor="ph-salary" className="mb-1.5 block text-[13px] font-bold leading-5 text-muted-blue">
          월급 (세전, 월 소득)
        </label>
        <div className="relative max-w-md">
          <NumberInput
            id="ph-salary"
            manwonTo={100_000_000}
            type="text"
            inputMode="numeric"
            value={salaryFmt}
            onChange={(e) => setSalaryFmt(e.target.value)}
            maxLength={15}
            aria-invalid={!r}
            aria-describedby="ph-input-help"
            enterKeyHint="done"
            className="w-full rounded-xl border-2 border-electric bg-accent py-3.5 pl-4 text-2xl font-black tabular-nums text-link transition focus:outline-none"
            style={{ paddingRight: `${room(said)}rem` }}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-[13px] font-bold text-electric">{said}</span>
          <Slider edge quiet label="월급" value={salary} min={1_000_000} max={8_000_000} step={50_000} text="" onChange={(v) => setSalaryFmt(v.toLocaleString("ko-KR"))} />
        </div>
        {/* 평소(정상 입력, 상·하한 밖)에는 sr-only — aria-describedby 대상과 낭독 문구는 남기고 화면 높이는 0.
            10/23 상시 노출로 결과창 광고(CalcResultAd)가 한 줄 내려갔다(2026-11-01 운영자 승인 B11). 입력 오류·상한·하한일 때만 보이는 한 줄. */}
        <p id="ph-input-help" className={!r || r.capped || r.floored ? "mt-5 text-xs font-bold text-electric" : "sr-only"}>
          {!r ? "0보다 큰 월 소득을 입력해 주세요." : r.capped
            ? `상한 ${fmt(BASE_CAP)}원 적용 · 2027년 7월 이후 기준은 미반영`
            : r.floored ? `하한 ${fmt(BASE_FLOOR)}원 적용 · 실제 가입·납부 대상 여부를 확인해 주세요.`
            : `기준소득월액 ${fmt(r.base)}원 · 천 원 미만 절사`}
        </p>
      </div>

      <div ref={measurement.resultRef} role="region" aria-label="국민연금 보험료 계산 결과" className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 8px 40px #0145F225" }}>
        <AnswerHead id="ph-more" label="2027년 1월부터 매달 더 내는 연금보험료" live="매달 더 내는 돈" text={r ? `+${fmt(r.diffMonthly)}원` : "입력 대기"}
          sub={r ? `같은 조건을 12개월 유지하면 +${fmt(r.annualizedDifference)}원` : "월 소득을 입력하면 연금보험료 증가분을 계산합니다."} />
        {/* 세 금액을 같은 자(회사 몫까지 더한 총 보험료)로 견준다 */}
        <dl className="bg-white dark:bg-canvas-900 px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3 text-sm">
          {[
            { label: `2026년 본인 부담 (${pctLabel(RATE_2026)})`, value: r?.p2026 },
            { label: `2027년 본인 부담 (${pctLabel(RATE_2027)})`, value: r?.p2027 },
            { label: `회사 부담 합산 총 보험료 (${pctLabel(RATE_2027 * 2)})`, value: r?.totalWithEmployer2027 },
          ].map(({ label, value }, i) => (
            <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-3 sm:block">
              <dt className="text-xs leading-5 text-muted-blue">{label}</dt>
              <dd className={`font-black tabular-nums ${i === 1 ? "text-electric" : "text-navy dark:text-canvas-50"}`}>{value === undefined ? "—" : `월 ${fmt(value)}원`}</dd>
              <dd className="mt-1 w-full"><Meter value={value && r ? value / r.totalWithEmployer2027 : 0} color={i === 1 ? "var(--pay-net)" : "var(--pay-pension)"} className="!h-1.5" /></dd>
            </div>
          ))}
        </dl>
      </div>

      {/* 결과 직하 광고 */}
      <CalcResultAd />
      <p className="text-xs leading-relaxed text-faint-blue">
        직장가입자의 국민연금 보험료만 비교한 추정치입니다. 소득세·건강보험 등 다른 공제는 계산하지 않아 전체 실수령액 차이와 다를 수 있습니다.
        2026년 7월~2027년 6월 상·하한을 양쪽에 동일하게 적용하며, 12개월 환산액은 2027년 7월 기준 변경을 예측하지 않습니다.
      </p>
    </div>
  );
}
