"use client";

import { useState } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import LiveAnswer from "@/components/calc/LiveAnswer";
import Reels from "@/components/motion/Reels";
import { calculateChildDeduction2026, CHILD_DEDUCTION_COUNT_LIMIT, type ChildDeductionInput } from "@/lib/childDeduction";

function fmt(n: number) { return n.toLocaleString("ko-KR"); }

const RESULT_NOTE = "두 금액을 더해 환급액으로 계산하지 않습니다. 실제 적용 세액공제는 다른 공제와 남은 세액 등에 따라 제한될 수 있습니다. 실제 환급·추가 납부는 최종 결정세액과 이미 낸 세금의 차이이며, 이 계산에는 지방소득세와 장애인 등 추가공제를 포함하지 않습니다.";

export default function ChildDeductionClient() {
  const [input, setInput] = useState<ChildDeductionInput>({
    basicDeductionChildren: 0, childTaxCreditEligibleChildren: 0,
    firstBirthOrAdoption: 0, secondBirthOrAdoption: 0, thirdPlusBirthOrAdoption: 0,
  });
  const result = calculateChildDeduction2026(input);
  const update = (field: keyof ChildDeductionInput, value: number) => setInput((previous) => ({
    ...previous, [field]: value,
    ...(field === "basicDeductionChildren" ? { childTaxCreditEligibleChildren: Math.min(previous.childTaxCreditEligibleChildren, value) } : {}),
  }));

  return (
    <div className="space-y-5 mb-10">
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 sm:p-6 space-y-6">
        <fieldset aria-describedby="child-eligibility">
          <legend className="font-bold text-navy dark:text-canvas-50">1. 내가 기본공제를 신청할 자녀·손자녀</legend>
          <p id="child-eligibility" className="mt-2 mb-4 text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
            2026년 귀속 기본공제의 나이·소득·부양 요건을 충족하고 다른 가족이 중복 신청하지 않는 인원만 넣어 주세요.
            일반적으로 만 20세 이하이며, 연간 소득금액 100만원 이하(근로소득만 있으면 총급여 500만원 이하)여야 합니다.
            장애인은 나이 제한이 없지만 소득 요건은 확인해야 합니다.
          </p>
          <div className="grid sm:grid-cols-2 gap-5">
            <Counter label="기본공제 대상 전체" value={input.basicDeductionChildren} onChange={(value) => update("basicDeductionChildren", value)} />
            <Counter label="그중 연간 자녀세액공제 대상" value={input.childTaxCreditEligibleChildren} max={input.basicDeductionChildren} onChange={(value) => update("childTaxCreditEligibleChildren", value)} />
          </div>
          {/* 결과 직하 CalcResultAd 위 안내 — 10/26 이전 줄 수(320px 추정 3줄, 종전 6줄)로 되돌린 짧은 요약 (2026-11-01 B09 P4-05).
              연령 판정 시점(해당 과세기간 중 요건 나이에 해당되는 날)·사망 등 예외·근거 법령은 page.tsx 의 광고 아래
              본문·자주 묻는 질문 둘째 답에 그대로 있다. 나이 기준 표기는 법률 제21548호 부칙 제2조 그대로. */}
          <p className="mt-3 text-xs text-muted-blue dark:text-canvas-300">연간 자녀세액공제 대상에는 2026년 귀속 9세 이상(2017년생 제외)인 인원만 넣으세요. 두 번째 인원은 첫 번째에 포함됩니다.</p>
        </fieldset>

        <fieldset aria-describedby="child-birth-help">
          <legend className="font-bold text-navy dark:text-canvas-50">2. 그중 2026년에 출산·입양한 자녀</legend>
          <p id="child-birth-help" className="mt-2 mb-4 text-sm text-muted-blue dark:text-canvas-300">
            자녀의 순서별로 해당 인원을 입력하세요. 출산은 해당 연도 출생, 입양은 해당 연도 입양신고 기준입니다.
            손자녀는 이 출산·입양 항목에 넣지 않습니다.
          </p>
          <div className="grid sm:grid-cols-3 gap-5">
            <Counter label="첫째 출산·입양" value={input.firstBirthOrAdoption} max={1} onChange={(value) => update("firstBirthOrAdoption", value)} />
            <Counter label="둘째 출산·입양" value={input.secondBirthOrAdoption} max={1} onChange={(value) => update("secondBirthOrAdoption", value)} />
            <Counter label="셋째 이후 출산·입양" value={input.thirdPlusBirthOrAdoption} onChange={(value) => update("thirdPlusBirthOrAdoption", value)} />
          </div>
        </fieldset>
      </div>

      <LiveAnswer to="child-credit" label="세액공제" text={result.valid ? `${fmt(result.taxCreditBeforeLimit)}원` : "입력 확인"} />
      {/* 입력 조합이 맞지 않아도(예: 출산·입양 인원이 기본공제 인원보다 많음) 두 카드 구성은 그대로 두고 금액만 '—'
          (2026-11-01 B08 IVT-05). 종전에는 결과가 오류 문장 한 줄로 줄어 버튼을 누를 때마다 아래 CalcResultAd 가 크게
          오르내렸다. 오류는 설명 문단 자리에 보이고, 설명 문단은 보이지 않게 남겨 같은 높이를 유지한다(오류 문장이 더 짧다). */}
      <section aria-label="자녀 공제액 결과" aria-live="polite" aria-atomic="true" className="rounded-2xl border border-canvas-200 dark:border-canvas-800 bg-white dark:bg-canvas-900 p-5 sm:p-6">
        <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-4">공제액은 두 종류로 나뉩니다</h2>
        <dl className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-canvas-50 dark:bg-canvas-800 p-4">
            <dt className="text-sm font-bold text-muted-blue dark:text-canvas-300">소득공제액</dt>
            <dd className="mt-2 text-3xl font-black tabular-nums text-navy dark:text-canvas-50">{result.valid ? <Reels text={`${fmt(result.incomeDeduction)}원`} /> : "—"}</dd>
            <dd className="mt-2 text-sm text-muted-blue dark:text-canvas-300">기본공제 대상 1명당 150만원. 세금 계산의 기초가 되는 소득을 줄이는 금액입니다.</dd>
          </div>
          <div className="rounded-xl bg-electric-5 dark:bg-canvas-800 p-4">
            <dt className="text-sm font-bold text-muted-blue dark:text-canvas-300">세액공제 계산액 · 소득세 기준</dt>
            <dd id="child-credit" className="mt-2 scroll-mt-44 text-3xl font-black tabular-nums text-electric dark:text-canvas-50">{result.valid ? <Reels text={`${fmt(result.taxCreditBeforeLimit)}원`} /> : "—"}</dd>
            <dd className="mt-2 text-sm text-muted-blue dark:text-canvas-300">자녀세액공제 {result.valid ? <>{fmt(result.childTaxCredit)}원</> : "—"}<br />출산·입양 공제 {result.valid ? <>{fmt(result.birthAdoptionTaxCredit)}원</> : "—"}</dd>
          </div>
        </dl>
        {result.valid ? (
          <p className="mt-4 text-sm leading-relaxed text-muted-blue dark:text-canvas-300">
            {RESULT_NOTE}
          </p>
        ) : (
          <div className="mt-4 grid">
            <p aria-hidden="true" className="invisible col-start-1 row-start-1 text-sm leading-relaxed">{RESULT_NOTE}</p>
            <p className="col-start-1 row-start-1 text-sm font-medium leading-relaxed text-red-700 dark:text-red-300">{result.error}</p>
          </div>
        )}
      </section>

      <CalcResultAd />
    </div>
  );
}

function Counter({ label, value, onChange, max = CHILD_DEDUCTION_COUNT_LIMIT }: { label: string; value: number; onChange: (v: number) => void; max?: number }) {
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-3 sm:block">
      <p className="text-sm font-bold text-muted-blue dark:text-canvas-300 sm:mb-1">{label}</p>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} disabled={value === 0}
          className="h-11 w-11 shrink-0 rounded-xl sm:h-10 sm:w-10 border border-canvas-200 bg-canvas-50 text-xl font-black text-electric transition-transform active:scale-90 disabled:opacity-40 dark:border-canvas-700 dark:bg-canvas-800"
          aria-label={`${label} 줄이기`}>−</button>
        <span className="min-w-14 flex-1 text-center text-2xl font-black tabular-nums text-navy dark:text-canvas-50" aria-live="polite"><Reels text={`${value}명`} /></span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value === max}
          className="h-11 w-11 shrink-0 rounded-xl sm:h-10 sm:w-10 bg-electric text-xl font-black text-white transition-transform active:scale-90 disabled:opacity-40"
          aria-label={`${label} 늘리기`}>+</button>
      </div>
    </div>
  );
}
