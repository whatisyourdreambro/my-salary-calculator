// src/app/military-pay-2026/Budget2027Section.tsx
// 2027 군 초급간부 처우 — 예산 섹션 (서버 컴포넌트, 2026-09-26 준비 · RL-13 2026-11-15 재착지, 운영자 2026-11-13 질문 2 승인).
// 위치: 본문 컬럼 마지막 광고(CoupangBanner) 아래, 세후 계산기 역링크 문단 뒤(본문 컬럼 맨 끝) — 어떤 광고 위에도 두지 않는다.
// 2027년 예산은 2026-12-02 국회 통과(국방예산 72조 6,559억원, 초급간부 최대 5.9% —
//   https://www.sidae.com/article/2026120222091230857). 행별 금액은 의결 결과 원문을 확인하지 못해 '정부안' 배지를 두고,
//   안내 문장에서 예산안 원문 기준임을 밝힌다. 호봉별 봉급은 보수규정 개정 공포로 확정된다.
// 규칙: FAQ 항목·JSON-LD·title 변경 없음(FAQ 는 Coupang 위라 추가 금지), 2027 호봉표·예상표 없음(2026-09-25 결정),
//   수치는 src/lib/militaryBudget2027.ts(기획예산처·국방부 원문)에서만 가져온다.
// '월 300만원'이 수당을 포함한 금액이라는 설명은 바로 위 글(OfficerPaySections #raise)이 맡는다(2026-12-26).
// id="budget-2027" 은 향후 앵커 링크용(외부·내부 링크가 걸릴 수 있으니 바꾸지 말 것).

import { Landmark, AlertTriangle } from "lucide-react";
import {
  MILITARY_BUDGET_2027_ROWS,
  MILITARY_BUDGET_2027_SOURCE,
  MILITARY_BUDGET_2027_MND_SOURCE,
  MILITARY_BUDGET_2027_STATUS_LINE,
  ENLISTED_PAY_2027_LINE,
} from "@/lib/militaryBudget2027";

export default function Budget2027Section() {
  return (
    <section
      id="budget-2027"
      aria-labelledby="budget-2027-heading"
      className="mt-10 mb-12 scroll-mt-28 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200"
    >
      <h2
        id="budget-2027-heading"
        className="text-xl font-black text-navy mb-3 flex items-center gap-2"
      >
        <Landmark className="w-5 h-5 text-electric flex-shrink-0" aria-hidden="true" />
        군 초급간부 처우 — 2027년 예산
      </h2>
      <p className="inline-flex items-start gap-2 text-xs text-amber-800 px-4 py-2 bg-amber-50 rounded-xl border border-amber-200 mb-5">
        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <span>{MILITARY_BUDGET_2027_STATUS_LINE}</span>
      </p>
      <p className="text-sm text-muted-blue leading-relaxed mb-5">
        2027년 예산에는 부사관·장교 초급간부 처우개선이 담겼습니다. 아래 금액은 2026년 9월 정부
        예산안 원문 기준이며, 호봉별 봉급은 공무원보수규정 개정으로 정해집니다.
      </p>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {MILITARY_BUDGET_2027_ROWS.map((row) => (
          <li key={row.key} className="p-4 bg-canvas rounded-2xl">
            <p className="flex items-start justify-between gap-2 text-sm font-bold text-faint-blue mb-1">
              <span>{row.label}</span>
              <span className="flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200">
                {row.status}
              </span>
            </p>
            <p className="text-base font-black text-navy tabular-nums">{row.value}</p>
          </li>
        ))}
      </ul>

      <div className="mt-5 space-y-3 text-sm text-muted-blue leading-relaxed">
        <p className="font-bold text-navy">{ENLISTED_PAY_2027_LINE}</p>
      </div>

      <p className="text-xs text-faint-blue mt-5 leading-6">
        출처:{" "}
        <a
          href={MILITARY_BUDGET_2027_SOURCE.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-electric font-bold hover:underline"
        >
          {MILITARY_BUDGET_2027_SOURCE.issuer} {MILITARY_BUDGET_2027_SOURCE.title}
        </a>{" "}
        (정책브리핑 보도자료 첨부, {MILITARY_BUDGET_2027_SOURCE.asOf}) ·{" "}
        <a
          href={MILITARY_BUDGET_2027_MND_SOURCE.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-electric font-bold hover:underline"
        >
          {MILITARY_BUDGET_2027_MND_SOURCE.issuer} 2027 국방예산 발표
        </a>{" "}
        (정책브리핑, {MILITARY_BUDGET_2027_MND_SOURCE.asOf})
      </p>
    </section>
  );
}
