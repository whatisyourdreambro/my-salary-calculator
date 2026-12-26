// src/components/ListedCompanyMore.tsx
//
// 상장사 쪽(/salary-db/listed/[stockCode])의 마지막 광고 아래 — 어림하는 법과 오차, 평균연봉의 공제 내역, 회사 실적과 임원 보수, 질문답 (2026-12-26).
// 값: 사업보고서(dartLite·dartListedFacts)와 그것으로 어림한 연차별 연봉(careerEstimate). 질문답은 본 쪽의 구조화 데이터와 같은 함수(listedFaq)에서 나온다.
// 병렬 라우트 @below 로만 들어간다 — 광고 위로 옮기지 말 것. ★ 서버 전용.
import { ChevronDown } from "lucide-react";
import { CURRENT_RATE_LABELS, CURRENT_RATES_YEAR } from "@/config/currentRates";
import { DART_LISTED_FACTS_YEAR, dartListedFacts, type ListedTriple } from "@/data/dart/dartListedFacts";
import { josa } from "@/lib/josa";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { estimateMethod, listedFaq, type ListedView } from "@/lib/salary-data/listedCompanyText";
import { calculateSalary2026 } from "@/lib/TaxLogic";

const box = "rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6";
const heading = "mb-3 text-lg font-black text-navy sm:text-xl";

/** 억원 → '1조 880억원' · '-1,240억원' */
function eok(value: number | null): string {
  if (value === null) return "—";
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const jo = Math.floor(abs / 10_000);
  const rest = abs % 10_000;
  if (!jo) return `${sign}${abs.toLocaleString("ko-KR")}억원`;
  return `${sign}${jo.toLocaleString("ko-KR")}조${rest ? ` ${rest.toLocaleString("ko-KR")}억원` : "원"}`;
}

/** 실적 한 문장 — 영업이익이 어떻게 바뀌었는지(적자·흑자는 말로) */
function profitSentence([now, before]: ListedTriple): string {
  const year = DART_LISTED_FACTS_YEAR;
  if (now === null) return "";
  if (before === null) return now < 0 ? `${year}년에는 영업손실 ${eok(-now)}을 냈습니다.` : `${year}년 영업이익은 ${eok(now)}입니다.`;
  if (now < 0) return before < 0 ? `${year}년 영업손실은 ${eok(-now)}이고, 한 해 전에도 ${eok(-before)} 손실이었습니다.` : `${year}년에는 영업손실 ${eok(-now)}을 냈습니다. 한 해 전에는 ${eok(before)} 이익이었습니다.`;
  if (before <= 0) return `${year}년 영업이익은 ${eok(now)}으로, 한 해 전 손실에서 이익으로 돌아섰습니다.`;
  const change = Math.round(((now - before) / before) * 100);
  return change === 0
    ? `${year}년 영업이익은 ${eok(now)}으로 한 해 전과 비슷합니다.`
    : `${year}년 영업이익은 ${eok(now)}으로 한 해 전보다 ${Math.abs(change).toLocaleString("ko-KR")}% ${change > 0 ? "늘었습니다" : "줄었습니다"}.`;
}

export default function ListedCompanyMore({ view }: { view: ListedView }) {
  const { company: c, estimate } = view;
  const name = c.nameKo;
  const [executives, results] = dartListedFacts[c.corpCode] ?? [null, null];
  const tax = calculateSalary2026(c.avgSalaryManwon * 10_000, 200_000, 1, 0);
  const won = (value: number) => `${Math.round(value).toLocaleString("ko-KR")}원`;
  const deductions = [
    { label: `국민연금 ${CURRENT_RATE_LABELS.pension}`, value: tax.nationalPension },
    { label: "건강보험·장기요양", value: tax.healthInsurance + tax.longTermCare },
    { label: "고용보험", value: tax.employmentInsurance },
    { label: "소득세·지방소득세", value: tax.incomeTax + tax.localIncomeTax },
  ];
  const years = [DART_LISTED_FACTS_YEAR, DART_LISTED_FACTS_YEAR - 1, DART_LISTED_FACTS_YEAR - 2];
  return (
    <div data-msy-module="listed-more" className="mx-auto max-w-5xl space-y-6 px-4 pb-8 sm:px-6 lg:px-8">
      {estimate && (
        <section className={box} aria-labelledby="listed-method">
          <h2 id="listed-method" className={heading}>신입·연차별 연봉은 이렇게 셈했습니다</h2>
          <div className="space-y-2 text-sm leading-7 text-muted-blue">
            {estimateMethod(view).map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </section>
      )}

      <section className={box} aria-labelledby="listed-deductions">
        <h2 id="listed-deductions" className={heading}>평균연봉에서 달마다 떼는 돈</h2>
        <table className="w-full text-sm">
          <caption className="sr-only">{`${name} 평균연봉의 월 공제 내역(${CURRENT_RATES_YEAR}년 요율)`}</caption>
          <tbody>
            {deductions.map((row) => (
              <tr key={row.label} className="border-b border-canvas-200/60">
                <th scope="row" className="py-2 pr-2 text-left font-bold text-muted-blue">{row.label}</th>
                <td className="py-2 text-right tabular-nums text-navy">{won(row.value)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" className="py-2 pr-2 text-left font-bold text-navy">세후 월급</th>
              <td className="py-2 text-right font-black tabular-nums text-primary">{won(tax.netPay)}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-2 text-xs leading-5 text-muted-blue">
          {`평균연봉 ${formatManwonKorean(c.avgSalaryManwon)}을 열두 달로 나누고 ${CURRENT_RATES_YEAR}년 요율로 셈했습니다. 본인 1명, 비과세 식대 월 20만원 기준입니다.`}
        </p>
      </section>

      {(executives || results) && (
        <section className={box} aria-labelledby="listed-results">
          <h2 id="listed-results" className={heading}>
            {results && executives ? `${name} 실적과 임원 보수` : results ? `${name} 실적` : `${name} 임원 보수`}
          </h2>
          <div className="space-y-3 text-sm leading-7 text-muted-blue">
            {results && (
              <>
                <p>{profitSentence(results[2])}</p>
                <table className="ms-tight-table w-full text-sm">
                  <caption className="sr-only">{`${name} 최근 세 해 실적`}</caption>
                  <thead>
                    <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
                      <th scope="col" className="py-2 pr-2 font-bold">{results[0] ? "연결 기준" : "별도 기준"}</th>
                      {years.map((year) => (
                        <th key={year} scope="col" className="py-2 pr-2 text-right font-bold">{year}년</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(["매출", "영업이익", "순이익"] as const).map((label, index) => (
                      <tr key={label} className="border-b border-canvas-200/60 last:border-0">
                        <th scope="row" className="py-2 pr-2 text-left font-bold text-muted-blue">{label}</th>
                        {results[(index + 1) as 1 | 2 | 3].map((value, i) => (
                          <td key={years[i]} className="py-2 pr-2 text-right tabular-nums text-navy">{eok(value)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
            {executives && (
              <p>
                {`등기하지 않은 임원 ${executives[0].toLocaleString("ko-KR")}명의 ${DART_LISTED_FACTS_YEAR}년 평균 보수는 ${formatManwonKorean(executives[1])}으로, 직원 평균의 ${(executives[1] / c.avgSalaryManwon).toFixed(1)}배입니다.`}
              </p>
            )}
            <p className="text-xs leading-5">{`${josa(name, "이/가")} 낸 ${DART_LISTED_FACTS_YEAR} 사업연도 사업보고서 값입니다. 실적은 1억원 단위로 반올림했습니다.`}</p>
          </div>
        </section>
      )}

      <section className={box} aria-labelledby="listed-faq">
        <h2 id="listed-faq" className={heading}>자주 묻는 질문</h2>
        <div className="divide-y divide-canvas-200">
          {listedFaq(view).map((item) => (
            <details key={item.question} className="group py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-navy [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown className="h-4 w-4 shrink-0 text-electric transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="faq-answer mt-2 text-sm leading-7 text-muted-blue">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
