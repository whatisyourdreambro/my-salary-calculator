// src/components/CompanySalaryTable.tsx
//
// 회사 페이지 — 직급별 연봉/실수령액 자동 표 (server component, SEO 텍스트)
// thin content 탈출용: 직급 5단계 × 연봉/세금/실수령 자동 계산.
//
// '연 실수령' 셀 → /salary/[amount] hop (2026-09-12 S2-2, 높이 0):
//   · 행당 링크 1개(이 열만), 쪽당 ≤5, 표에 행·열 추가 없음. 링크는 display:inline 밑줄 텍스트라
//     48px 행 높이가 그대로다 (탭 타깃은 셀이 아니라 글자 — 접근성 트레이드오프, 의도된 것).
//   · href 는 정본 salaryReportHref: 정적 집합 범위 밖(임원 3.5억 초과 등)·최근접 금액 오차 2% 초과는
//     null → 평문 유지. dynamicParams=false 라 클램프해 보내면 틀린 목적지, 1원 어긋나면 404 라서다.
//   · 클릭 계측은 루트 InternalLinkTracker 가 data-msy-module 로 잡는다 — onClick 금지(서버 컴포넌트).

import type { CompanyProfile, JobLevel } from "@/types/company";
import Link from "@/components/AppLink";
import { vars } from "@/components/motion/RowBar";
import { calculateSalary2026 } from "@/lib/TaxLogic";
// 표 제목의 세법 연도 = 현행 요율 포인터 (실수령 열이 같은 포인터로 계산됨 — 2026-09-25 N3)
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { salaryReportHref } from "@/lib/salaryRedirect";
// 행 금액 단일 소스 — 신입 행은 알리오 공시 초임이 있는 공공기관이면 그 값 (COMPANY-05)
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { getPublicPay } from "@/data/publicPay";
import "../app/salary-db/looks.css";

/** 사이트 공통 기준 — /salary/[amount]·/table 과 같은 비과세 식대 월 20만원 */
const NON_TAXABLE_MONTHLY = 200_000;

// 세율표·근로소득공제 인라인 사본은 정본 엔진 도입으로 제거했다
// (verify:tax 의 리터럴 감시 대상도 함께 줄어든다).
// 정본 엔진 재사용 (2026-09-06 전수검사).
// 종전에는 산출세액에 일률 ×0.7 을 곱해 근로소득세액공제를 근사하고 비과세
// 식대(월 20만원)도 빼먹은 인라인 사본을 썼다. 근로소득세액공제는 총급여
// 구간별 한도(1.2억 초과 20만원)가 있어 고연봉일수록 오차가 폭증했다 —
// 회사 상세 430쪽의 '리드·임원' 행이 사이트 자체 계산기(/salary/[amount]) 대비
// 연봉 2억에서 +9.9%, 8억에서 +21.1% 과다, 4,000만에서는 -2.0% 과소였다.
function estimateNetSalary(annualSalary: number): {
  totalDeduction: number;
  netAnnual: number;
  netMonthly: number;
} {
  const r = calculateSalary2026(annualSalary, NON_TAXABLE_MONTHLY, 1, 0);
  return {
    totalDeduction: r.totalDeductions * 12,
    netAnnual: r.netPay * 12,
    netMonthly: r.netPay,
  };
}

const RANK_LABELS: Record<JobLevel, { ko: string; years: string; range: string }> = {
  entry: { ko: "신입", years: "(1~2년차)", range: "사원" },
  junior: { ko: "주니어", years: "(3~5년차)", range: "사원·대리" },
  senior: { ko: "시니어", years: "(6~10년차)", range: "과장·차장" },
  lead: { ko: "리드", years: "(11~15년차)", range: "차장·부장" },
  executive: { ko: "임원", years: "(15년차 이상)", range: "임원급" },
};

function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}

export default function CompanySalaryTable({ company }: { company: CompanyProfile }) {
  const ranks: JobLevel[] = ["entry", "junior", "senior", "lead", "executive"];
  // 공시 초임 행이 있는 회사만 표 안내 문장과 아래 두 카드의 말을 바꾼다. 다른 회사는 문구·텍스트 노드 구조 그대로
  // (노드가 잘게 나뉘면 글자 사이 간격 반올림으로 폭이 바뀌어 GuideMidAd 가 내려갈 수 있다).
  const officialEntry = companySalaryTableRow(company, "entry").official;
  // 급여 공시를 옮긴 공공기관 — 신입과 임원(상임이사)은 공시 금액, 그 사이는 공시 두 값을 이은 추정(쪽 맨 아래 CompanyPublicPay 에 방법)
  const publicPay = getPublicPay(company.id);
  const rows = ranks.map((rank) => {
    const comp = company.salary[rank];
    // 공시 초임 행: 총 연봉은 공시 합계, 성과급 칸은 공시 값, 기본급 칸은 나머지(수당 포함)
    // 공시 초임은 첫해 금액 — 2년차부터는 성과급이 더해진다. 임원이 공시된 미등기임원 평균이면 그렇게 적는다
    const filedPeople = comp.filedPeople ?? 0;
    const years = rank === "entry" && officialEntry ? "(첫해)" : filedPeople > 0 ? "(미등기)" : RANK_LABELS[rank].years;
    const { base, incentive, total } = companySalaryTableRow(company, rank);
    const stockValue = comp.stock?.amount || 0;
    const totalWithStock = total + stockValue;
    const net = estimateNetSalary(total);
    // 연 실수령 셀의 /salary 리포트 링크 — 집합 밖·오차 2% 초과는 null(평문)
    const salaryHref = salaryReportHref(total);
    // href 가 실제로 가리키는 정적 금액(최근접 스냅, 오차 ≤2%). 총액과 다르면 title 에 '구간'으로 밝힌다 —
    // 1,890 링크 중 112건이 스냅인데 title 은 행 총액을 정확한 목적지처럼 말했다 (2026-09-12 리뷰 지적).
    const salaryHrefAmount = salaryHref ? Number(salaryHref.slice("/salary/".length)) : null;
    const salaryHrefTitle =
      salaryHrefAmount !== null && salaryHrefAmount !== total
        ? `연봉 ${fmt(salaryHrefAmount)}원 구간 실수령액 상세`
        : `연봉 ${fmt(total)}원 실수령액 상세`;

    return {
      rank,
      label: `${RANK_LABELS[rank].ko} ${years}`,
      name: RANK_LABELS[rank].ko,
      years,
      range: filedPeople > 0 ? `${filedPeople.toLocaleString("ko-KR")}명 평균` : RANK_LABELS[rank].range,
      filed: filedPeople > 0,
      base,
      incentive,
      stock: stockValue,
      stockType: comp.stock?.type,
      signOn: comp.signOn || 0,
      total,
      totalWithStock,
      salaryHref,
      salaryHrefTitle,
      ...net,
    };
  });

  // 주식보상(RSU·스톡옵션) 데이터가 실제로 있는 회사만 열 추가.
  // amount: 0 으로 입력된 회사(예: 전액 현금 보상)는 열 없이 기존과 동일 렌더.
  const hasStock = rows.some((row) => row.stock > 0);
  // 사인온 보너스가 있는 직급만 표 하단에 별도 명시 (1회성 — 연봉 합산 금지).
  const signOnRows = rows.filter((row) => row.signOn > 0);
  // 총 연봉 아래 막대의 잣대 — 리드가 가득이다. 임원은 몇 배씩 커서 그대로 견주면 앞의 네 줄이 점이 된다(임원 막대는 끝을 끊어 그린다)
  const barTop = Math.max(...rows.slice(0, 4).map((row) => row.total));

  return (
    <section data-msy-module="company-salary-net" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-black text-navy dark:text-canvas-50 mb-2">
          {company.name.ko} 직급별 연봉 · 실수령액 ({CURRENT_RATES_YEAR} 세법 기준)
        </h2>
        <p className="text-sm text-muted-blue dark:text-canvas-300">
          {publicPay
            ? "신입·임원은 알리오 공시 금액, 3~15년차는 공시 초임과 평균을 이은 추정입니다."
            : officialEntry
            ? `신입은 알리오 공시 초임(${officialEntry.fiscalYear}년 결산, ${officialEntry.bonusCoversAppraisal ? "성과상여금 포함" : "경영평가 성과급 제외"}), 나머지는 추정치입니다.`
            : "신입부터 임원까지 직급별 추정 연봉, 세금 공제 후 실수령액, 월 실수령까지 한눈에 비교하세요."}
        </p>
      </div>

      {/* 휴대폰: 오른쪽에 칸이 더 있다는 그림자(ms-more-right), 옆으로 밀어도 직급은 왼쪽에 붙어 있다(sticky). 표가 보이면 한 번 옆으로 살짝 밀렸다 돌아온다(data-ms-peek) */}
      <div data-ms-scene="" data-ms-peek="" className="ms-more-right overflow-x-auto rounded-2xl border border-canvas-200 dark:border-canvas-800 bg-white dark:bg-canvas-900">
        {/* 총 연봉·월 실수령을 앞에 둔다 — 휴대폰에서는 앞의 세 열만 보이는데, 종전 순서로는 찾는 금액 둘이 화면 밖에 있었다(2026-12-25).
            금액은 줄바꿈하지 않는다('원'만 다음 줄로 떨어지던 것). 나머지 열은 옆으로 밀어 본다. */}
        <table data-ms-still="" className="w-full whitespace-nowrap text-[13px] sm:text-sm">
          <thead className="bg-electric text-white">
            <tr>
              <th className="sticky left-0 z-[1] bg-secondary py-3 pl-3 pr-2 text-left font-black sm:px-4">직급</th>
              <th className="px-2 py-3 text-right font-black sm:px-4">총 연봉</th>
              <th className="px-2 py-3 text-right font-black sm:px-4">월 실수령</th>
              <th className="px-2 py-3 text-right font-black sm:px-4">{officialEntry ? "기본급·수당" : "기본급"}</th>
              <th className="px-2 py-3 text-right font-black sm:px-4">인센티브</th>
              {hasStock && (
                <th className="px-2 py-3 text-right font-black sm:px-4">주식보상 포함</th>
              )}
              <th className="px-2 py-3 text-right font-black sm:px-4">세금·4대보험</th>
              <th className="px-2 py-3 text-right font-black sm:px-4">연 실수령</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-canvas-200 dark:divide-canvas-800">
            {rows.map((row, i) => (
              <tr key={row.rank} className="group hover:bg-electric-5 dark:hover:bg-canvas-800">
                <td className="sticky left-0 z-[1] bg-white py-3.5 pl-3 pr-2 transition-colors dark:bg-canvas-900 sm:px-4">
                  <div className="font-black text-navy dark:text-canvas-50">
                    {row.name} <span className="block text-xs font-bold sm:inline sm:text-sm sm:font-black">{row.years}</span>
                  </div>
                  <div className="text-xs text-faint-blue mt-0.5">{row.range}</div>
                </td>
                <td className="relative px-2 py-3.5 text-right font-black text-navy dark:text-canvas-50 tabular-nums sm:px-4">
                  <span className={`ms-under-bar${row.total > barTop ? " ms-cut" : ""}`} style={vars(row.total / barTop, i)}><i data-ms-run="" /></span>
                  {fmt(row.total)}원
                </td>
                <td className="px-2 py-3.5 text-right font-black text-electric tabular-nums sm:px-4">
                  {fmt(row.netMonthly)}원
                </td>
                <td className="px-2 py-3.5 text-right text-muted-blue dark:text-canvas-300 tabular-nums sm:px-4">
                  {row.filed ? "합계만 공시" : `${fmt(row.base)}원`}
                </td>
                <td className="px-2 py-3.5 text-right text-muted-blue dark:text-canvas-300 tabular-nums sm:px-4">
                  {row.incentive > 0 ? `${fmt(row.incentive)}원` : "—"}
                </td>
                {hasStock && (
                  <td className="px-2 py-3.5 text-right tabular-nums sm:px-4">
                    {row.stock > 0 ? (
                      <>
                        <div className="font-black firm-violet-600 dark:text-violet-400">
                          {fmt(row.totalWithStock)}원
                        </div>
                        <div className="text-xs text-faint-blue mt-0.5">
                          {row.stockType === "Option" ? "스톡옵션" : "RSU"} 연{" "}
                          {fmt(row.stock)}원
                        </div>
                      </>
                    ) : (
                      <span className="text-faint-blue">—</span>
                    )}
                  </td>
                )}
                <td className="px-2 py-3.5 text-right text-rose-600 tabular-nums sm:px-4">
                  -{fmt(row.totalDeduction)}원
                </td>
                <td className="px-2 py-3.5 text-right font-bold text-muted-blue dark:text-canvas-300 tabular-nums sm:px-4">
                  {row.salaryHref ? (
                    <Link
                      href={row.salaryHref}
                      className="underline decoration-dotted underline-offset-2 firm-decoration-solid"
                      title={row.salaryHrefTitle}
                    >
                      {fmt(row.netAnnual)}원
                    </Link>
                  ) : (
                    `${fmt(row.netAnnual)}원`
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 사인온 보너스 — 데이터가 있는 회사만 표 하단에 명시 (1회성, 연봉 미합산) */}
      {signOnRows.length > 0 && (
        <div className="mt-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4">
          <p className="text-sm font-black text-amber-800 dark:text-amber-300 mb-1">
            입사 시 사인온 보너스 별도 지급
          </p>
          <p className="text-sm text-amber-800 dark:text-amber-300">
            {signOnRows
              .map((row) => `${row.label} 약 ${fmt(row.signOn)}원`)
              .join(" · ")}
            {" — "}입사 첫 해에만 지급되는 일회성 금액으로, 위 표의 연봉·실수령액
            합계에는 포함하지 않았습니다.
          </p>
        </div>
      )}

      {/* 인사이트 텍스트 (SEO 본문) */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-electric-5 dark:bg-electric-10 border border-electric-20 p-5">
          <p className="text-xs font-black uppercase tracking-widest text-electric mb-2">
            연봉 성장 곡선
          </p>
          <p className="text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
            {officialEntry ? <>{company.name.ko} 신입 초임 </> : <>{company.name.ko} 신입 추정 </>}<strong className="text-navy dark:text-canvas-50">{fmt(rows[0].total)}원</strong>{publicPay ? "에서 임원 공시 " : rows[4].filed ? "에서 임원 " : "에서 임원 추정 "}<strong className="text-navy dark:text-canvas-50">{fmt(rows[4].total)}원</strong>{rows[4].filed && !publicPay ? "까지 " : "까지 약 "}<strong className="text-electric">{(rows[4].total / rows[0].total).toFixed(1)}배</strong>
            {officialEntry
              ? " 상승. 업종 비교는 아래에서 확인하세요."
              : " 상승. 동일 업종 평균과 비교는 아래 인사이트 섹션에서 확인하세요."}
          </p>
        </div>
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-5">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-2">
            실수령액 비율
          </p>
          <p className="text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
            실수령 비율은 신입 약{" "}
            <strong className="text-emerald-700 dark:text-emerald-400">
              {((rows[0].netAnnual / rows[0].total) * 100).toFixed(0)}%
            </strong>
            에서 임원 약{" "}
            <strong className="text-emerald-700 dark:text-emerald-400">
              {((rows[4].netAnnual / rows[4].total) * 100).toFixed(0)}%
            </strong>
            로 감소합니다. 누진세율이 높아지기 때문이며, IRP·연금저축 활용으로 절세 가능합니다.
          </p>
        </div>
      </div>

      <p className="text-xs text-faint-blue mt-4 text-center">
        * 1인·비과세 식대 월 20만원, 간이세액표 원천징수 기준. 부양가족·연말정산에 따라 실제와 다를 수 있습니다.
      </p>
      {hasStock && (
        <p className="text-xs text-faint-blue mt-2 text-center">
          * 주식보상(RSU·스톡옵션)은 베스팅 일정에 따라 나눠 취득되며 취득·행사
          시점에 별도 과세됩니다. 위 표의 세금·실수령액은 현금 보상(기본급+인센티브)
          기준입니다.
        </p>
      )}
    </section>
  );
}
