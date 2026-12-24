"use client";

import { useMemo, useState } from "react";
import NumberInput from "@/components/NumberInput";
import { calcAutoTax, ccTier } from "@/lib/autoTax";

function fmt(n: number): string {
  return Math.round(n).toLocaleString("ko-KR");
}

export default function AutoTaxClient() {
  const [cc, setCc] = useState(2000);
  const [years, setYears] = useState(3);
  const [isElectric, setIsElectric] = useState(false);
  const [yearlyPayment, setYearlyPayment] = useState(false);

  // 전기차는 본세 10만원 정액에 지방교육세 30%를 더해 총 13만원 (2026-07-13 정정: 13만원에 교육세를 또 더하던 오류)
  const tax = useMemo(() => calcAutoTax({ cc, years, electric: isElectric }), [cc, years, isElectric]);
  const total = yearlyPayment ? tax.annualTotal - tax.annualPaymentDiscount : tax.annualTotal;
  const reductionPercent = Math.round(tax.ageReduction * 100);
  const tier = ccTier(cc);

  return (
    <section className="my-6">
      <div className="rounded-3xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 p-5 sm:p-6">
        <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-4">
          내 자동차세 즉시 계산
        </h2>

        {/* 전기차 토글 */}
        <label className="flex items-center gap-3 mb-4 cursor-pointer">
          <input
            type="checkbox"
            checked={isElectric}
            onChange={(e) => setIsElectric(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-navy dark:text-canvas-100">
            전기차 (배기량 무관 — 본세 10만원 + 교육세 3만원 = 연 13만원)
          </span>
        </label>

        {/* 배기량 */}
        {!isElectric && (
          <div className="mb-4">
            <label htmlFor="auto-tax-cc" className="block text-sm font-bold text-navy dark:text-canvas-100 mb-2">
              배기량 (cc)
            </label>
            <NumberInput
              id="auto-tax-cc"
              type="number"
              value={cc}
              onChange={(e) => setCc(Math.max(0, Number(e.target.value) || 0))}
              min={0}
              max={10000}
              step={1}
              className="w-full px-4 py-3 rounded-xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-800 text-navy dark:text-canvas-50 font-bold text-lg focus:outline-none focus:border-electric"
            />
            <p className="mt-2 text-xs text-faint-blue">
              현재 적용 세율: {tier.rate}원/cc ({tier.label})
            </p>
          </div>
        )}

        {/* 차령 */}
        <div className="mb-4">
          <label htmlFor="auto-tax-years" className="block text-sm font-bold text-navy dark:text-canvas-100 mb-2">
            차령: {years}년차
          </label>
          <input
            id="auto-tax-years"
            type="range"
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            min={1}
            max={15}
            step={1}
            className="w-full"
            aria-valuetext={`${years}년차`}
          />
          <p className="mt-2 text-xs text-faint-blue">
            경감률: {reductionPercent}% {isElectric ? "(전기차는 경감 없음)" : years < 3 ? "(3년차부터 경감 시작)" : `(매년 5%씩 차감, 최대 50%)`}
          </p>
        </div>

        {/* 연납 여부 */}
        <label className="flex items-center gap-3 mb-6 cursor-pointer">
          <input
            type="checkbox"
            checked={yearlyPayment}
            onChange={(e) => setYearlyPayment(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm font-medium text-navy dark:text-canvas-100">
            1월 연납 (2~12월분 5% 공제, 실질 약 4.6%)
          </span>
        </label>

        {/* 결과 */}
        <div className="mt-6 p-5 rounded-2xl bg-electric-5 border border-electric-20">
          <p className="text-xs font-bold text-electric uppercase tracking-wider mb-2">
            최종 자동차세 (2026년 기준)
          </p>
          <p className="text-3xl sm:text-4xl font-black text-electric mb-3">
            {fmt(total)}원
          </p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-muted-blue dark:text-canvas-300">
              <span>본세 (배기량/정액)</span>
              <span>{fmt(tax.baseTax)}원</span>
            </div>
            {reductionPercent > 0 && (
              <div className="flex justify-between text-muted-blue dark:text-canvas-300">
                <span>차령 경감 ({reductionPercent}%) 후</span>
                <span>{fmt(tax.reducedTax)}원</span>
              </div>
            )}
            <div className="flex justify-between text-muted-blue dark:text-canvas-300">
              <span>지방교육세 (30%)</span>
              <span>+{fmt(tax.educationTax)}원</span>
            </div>
            {yearlyPayment && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                <span>1월 연납 공제 (실질 약 4.6%)</span>
                <span>-{fmt(tax.annualPaymentDiscount)}원</span>
              </div>
            )}
          </div>

          {!yearlyPayment && (
            <div className="mt-4 pt-4 border-t border-electric-20">
              <p className="text-xs font-bold text-navy dark:text-canvas-100 mb-1">
                {tax.singleBill ? "보통 6월에 한 번 (공제 후)" : "분납 시 6월·12월 각각 납부"}
              </p>
              <p className="text-lg font-black text-navy dark:text-canvas-50">
                {tax.singleBill ? `${fmt(tax.singleBillTotal)}원` : `${fmt(tax.annualTotal / 2)}원 × 2회`}
              </p>
            </div>
          )}
        </div>

        <p className="mt-4 text-xs text-faint-blue leading-relaxed">
          ※ 비영업용 승용차 기준. 영업용·승합·화물·이륜차는 별도 세율 적용. 실제 자동차세는 지자체
          공시 기준이며 본 계산기는 추정치입니다. 정확한 금액은 위택스(wetax.go.kr) 또는
          모바일 앱에서 확인하세요.
        </p>
      </div>
    </section>
  );
}
