// src/components/CompanyPublicPay.tsx
//
// 공공기관 회사 쪽의 마지막 광고 아래 — 직급별 기본급과 인원(보수규정을 읽은 곳만), 초임·평균보수 5년, 위 연봉표를 추정한 방법(서버 컴포넌트).
// CompanyBelowAdsBlocks 만 쓴다. 페이지(page.tsx)에 넣으면 광고 위로 올라가므로 넣지 않는다.
// 숫자는 src/data/publicPay.ts 의 공시 원문 값이고, 추정은 같은 파일의 publicPayEstimate 하나뿐이다.
import { bonusPercentOfBase, entryHasFullBonus, entryIncludesBonus, gradePayText, publicPayEstimate, tenureYears, type PublicPay } from "@/data/publicPay";
import { formatManwonKorean } from "@/lib/manwonFormat";

const manwon = (thousand: number) => formatManwonKorean(Math.round(thousand / 10));
const people = (n: number) => `${n.toLocaleString("ko-KR")}명`;
const alio = (apbaId: string, form: number) => `https://www.alio.go.kr/item/itemReportTerm.do?apbaId=${apbaId}&reportFormRootNo=${form}`;

const TABLE_BOX = "mt-3 overflow-x-auto rounded-2xl border border-canvas-200 dark:border-canvas-800 bg-white dark:bg-canvas-900 px-3 sm:px-4";
const HEAD_ROW = "border-b border-canvas-200 dark:border-canvas-800 text-xs text-faint-blue";
const ROW = "border-b border-canvas-200/60 dark:border-canvas-800/60 last:border-0";
const ROW_HEAD = "whitespace-nowrap py-2 pr-2 text-left font-medium text-muted-blue dark:text-canvas-300";
const CELL = "whitespace-nowrap py-2 pl-2 text-right tabular-nums text-muted-blue dark:text-canvas-300";
const CELL_STRONG = "whitespace-nowrap py-2 pl-2 text-right font-bold tabular-nums text-navy dark:text-canvas-50";
const NOTE = "mt-2 text-sm leading-7 text-muted-blue dark:text-canvas-300";

export default function CompanyPublicPay({ name, pay }: { name: string; pay: PublicPay }) {
  const [year, , average] = pay.years[0];
  const estimate = publicPayEstimate(pay);
  const { scale } = pay;
  const [hired, hiredNow] = pay.hires.map(Math.round);
  const sources = [
    { label: "알리오 직원 평균보수", url: alio(pay.apbaId, 2060) },
    { label: "임원연봉", url: alio(pay.apbaId, 2050) },
    { label: "신규채용", url: alio(pay.apbaId, 2040) },
    ...(scale
      ? [
          { label: "임직원 수", url: alio(pay.apbaId, 2020) },
          { label: `${scale.rule.name}(${scale.rule.revised} 개정)`, url: `https://www.alio.go.kr/occasional/ruleDtl.do?seq=${scale.rule.seq}` },
        ]
      : []),
  ];
  return (
    <section data-msy-module="company-public-pay" className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8" aria-labelledby="public-pay-heading">
      <h2 id="public-pay-heading" className="text-lg font-black text-navy dark:text-canvas-50">
        {scale ? `${name} 직급별 기본급과 초임·평균보수` : `${name} 신입 초임과 평균보수`}
      </h2>

      {scale && (
      <>
      <h3 className="mt-5 text-base font-bold text-navy dark:text-canvas-50">직급별 기본급</h3>
      <div className={TABLE_BOX}>
        <table className="ms-tight-table w-full text-sm">
          <caption className="sr-only">{name} 직급별 {scale.head}과 인원</caption>
          <thead>
            <tr className={HEAD_ROW}>
              <th scope="col" className="py-2 pr-2 text-left font-bold">직급</th>
              <th scope="col" className="py-2 pl-2 text-right font-bold">{scale.head}</th>
              <th scope="col" className="py-2 pl-2 text-right font-bold">인원(2026.9)</th>
            </tr>
          </thead>
          <tbody>
            {scale.grades.map((grade) => (
              <tr key={grade.name} className={ROW}>
                <th scope="row" className={ROW_HEAD}>{grade.name}</th>
                <td className={CELL_STRONG}>{gradePayText(grade)}</td>
                <td className={CELL}>{people(grade.people)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={NOTE}>{scale.note}</p>
      </>
      )}

      <h3 className="mt-6 text-base font-bold text-navy dark:text-canvas-50">최근 5년 추이</h3>
      <div className={TABLE_BOX}>
        <table className="ms-tight-table w-full text-sm">
          <caption className="sr-only">{name} 신입 초임·정규직 평균보수·성과상여금 {pay.years[pay.years.length - 1][0]}~{year}년</caption>
          <thead>
            <tr className={HEAD_ROW}>
              <th scope="col" className="py-2 pr-2 text-left font-bold">결산</th>
              <th scope="col" className="py-2 pl-2 text-right font-bold">신입 초임</th>
              <th scope="col" className="py-2 pl-2 text-right font-bold">평균보수</th>
              <th scope="col" className="py-2 pl-2 text-right font-bold">그중 성과급</th>
            </tr>
          </thead>
          <tbody>
            {pay.years.map(([y, entry, avg, bonus], i) => (
              <tr key={y} className={ROW}>
                <th scope="row" className={ROW_HEAD}>{y}년</th>
                <td className={i === 0 ? CELL_STRONG : CELL}>{manwon(entry)}</td>
                <td className={i === 0 ? CELL_STRONG : CELL}>{manwon(avg)}</td>
                <td className={i === 0 ? CELL_STRONG : CELL}>{manwon(bonus)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={NOTE}>
        {entryIncludesBonus(pay)
          ? `초임은 대졸 신입 기준이고 성과상여금 ${manwon(pay.entryBonus)}이 들어 있습니다. `
          : "초임은 대졸 신입 기준이고 성과급이 빠져 있습니다. "}
        {pay.entryFamily ? `배우자와 자녀 1명이 있을 때 받는 가족수당 연 ${manwon(pay.entryFamily)}도 들어 있어, 혼자인 신입은 그만큼 적습니다. ` : ""}
        {pay.yearsNote ? `${pay.yearsNote} ` : ""}
        {`평균보수는 정규직 1인당 금액입니다. ${year}년 평균은 남성 ${manwon(pay.men[0])}(근속 ${tenureYears(pay.men[1])}년), 여성 ${manwon(pay.women[0])}(근속 ${tenureYears(pay.women[1])}년)입니다. `}
        {`정규직은 2025년에 ${people(hired)}을 새로 뽑았습니다${hiredNow > 10 ? `. 2026년은 9월까지 ${people(hiredNow)}입니다.` : "."}`}
      </p>

      <h3 className="mt-6 text-base font-bold text-navy dark:text-canvas-50">위 연봉표는 이렇게 추정했습니다</h3>
      <p className={NOTE}>
        {`신입과 임원(상임이사)은 공시 금액입니다. 3~15년차는 공시된 두 금액을 근속으로 이었습니다. 성과급까지 받는 2년차를 약 ${formatManwonKorean(estimate.entry.total)}(${entryHasFullBonus(pay) ? "초임에 이미 평균보다 많은 성과급이 있어 같은 금액" : `성과급은 직원 평균 비율인 기본급의 ${bonusPercentOfBase(pay)}%`}), 평균 근속 ${tenureYears(pay.tenureMonths)}년인 직원을 ${pay.estimateAverage ? `의사직을 뺀 평균 ${manwon(pay.estimateAverage)}` : `평균보수 ${manwon(average)}`}으로 두고 그 사이는 해마다 같은 금액이 오른다고 보았습니다. ${tenureYears(pay.tenureMonths) < 12.5 ? "평균 근속보다 긴 해도 같은 폭으로 이었습니다. " : ""}표의 기본급 칸에는 수당이 들어 있습니다. 승진 시기와 교대근무, 근무지에 따라 실제 금액은 달라집니다.`}
      </p>

      <p className="mt-3 text-xs leading-6 text-faint-blue">
        출처:{" "}
        {sources.map((source, i) => (
          <span key={source.url}>
            {i > 0 && " · "}
            <a href={source.url} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
              {source.label}
            </a>
          </span>
        ))}
      </p>
    </section>
  );
}
