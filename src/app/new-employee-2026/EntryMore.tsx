// src/app/new-employee-2026/EntryMore.tsx
//
// 초봉 쪽의 마지막 광고 아래 (2026-12-26) — 제안 금액이 평균과 얼마나 다른지, 제안을 받았을 때 할 일, 나머지 표와 출처.
// 협상 안내는 종전 쪽에서 옮기며 출처 없는 말('±10% 협상 여지', '최소 5개 회사')을 뺐다. 서버 컴포넌트.
import Link from "@/components/AppLink";
import EntryTable, { PayWithNet } from "./EntryTable";
import {
  COLLEGE_ENTRY_2023,
  COLLEGE_ENTRY_UNDER_300_2023,
  COMPANY_STATED_ENTRY_2025,
  FIRST_JOB_MONTHLY_2026,
  GRADUATE_MONTHLY_2024,
  JOBKOREA_PAY_BY_YEARS,
  LATE_TWENTIES_PAY_2025,
  MIDSIZE_ENTRY,
  PAY_STAT_LINKS as LINK,
  PUBLIC_ENTRY_2025,
  SARAMIN_ENTRY_2025,
  SCHOOLING_ENTRY_EXAMPLES,
} from "@/data/payStats2026";
import { NET_BASIS, netMonth, won } from "@/lib/payStatsText";

const h2 = "text-lg font-black text-navy";
const text = "mt-2 text-sm leading-7 text-muted-blue";
const link = "font-bold text-electric underline underline-offset-4";

/** 제안받는 금액으로 많이 찾는 값(만원) */
const OFFERS = [2800, 3000, 3200, 3500, 4000, 4500, 5000];
const BIG_ENTRY = COLLEGE_ENTRY_2023[0][1];
const difference = (offer: number, average: number) => `${offer >= average ? "+" : "−"}${won(Math.abs(offer - average))}`;

const STEPS = [
  {
    title: "들어 있는 항목부터 묻기",
    body: "제안 금액에 상여금, 성과급, 고정 초과수당이 들어 있는지 확인합니다. 성과급을 넣은 4,000만원과 뺀 4,000만원은 다른 제안입니다.",
  },
  {
    title: "견줄 금액 찾기",
    body: "이 쪽 맨 위의 표에서 회사 크기와 학력이 맞는 줄을 봅니다. 그 회사가 초봉을 밝혔는지는 회사별 신입 초봉 순위에서 찾습니다.",
  },
  {
    title: "근거를 붙여 말하기",
    body: "\"제안 감사합니다. 비슷한 규모 회사의 대졸 초봉 평균이 ○○만원으로 나와 있어서, ○○만원까지 가능한지 여쭙고 싶습니다.\" 인턴 경험이나 자격증처럼 맡을 일과 이어지는 근거를 한두 가지 덧붙입니다.",
  },
  {
    title: "답할 날과 계약서 확인",
    body: "언제까지 답하면 되는지 묻고, 다른 결과를 기다린다면 솔직하게 말합니다. 회사는 임금의 구성항목, 계산방법, 지급방법을 서면으로 적어 줘야 합니다(근로기준법 제17조). 들은 금액과 다르면 서명하기 전에 고쳐 달라고 요청하세요.",
  },
];

const FIRST_YEARS = JOBKOREA_PAY_BY_YEARS[0];

export default function EntryMore() {
  return (
    <div data-msy-module="entry-pay-more" className="mx-auto mt-12 max-w-3xl space-y-10">
      <EntryTable
        id="entry-offer"
        title="제안받은 초봉은 평균과 얼마나 다를까"
        head={["제안 연봉", "세후 월급", "300명 미만 대비", "300명 이상 대비"]}
        rows={OFFERS.map((offer) => [won(offer), netMonth(offer), difference(offer, COLLEGE_ENTRY_UNDER_300_2023), difference(offer, BIG_ENTRY)])}
        note={`오른쪽 두 칸은 대졸 정규직 초봉의 2023년 평균(300명 미만 ${won(COLLEGE_ENTRY_UNDER_300_2023)}, 300명 이상 ${won(BIG_ENTRY)})과의 차이입니다. 그 뒤에 오른 몫은 들어 있지 않습니다.`}
      />

      <section aria-labelledby="entry-steps">
        <h2 id="entry-steps" className={h2}>제안을 받았을 때 할 일</h2>
        <ol className="mt-3 space-y-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3 rounded-2xl border border-canvas-200 bg-white p-4">
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-electric-10 text-sm font-black text-electric">{i + 1}</span>
              <div>
                <h3 className="text-sm font-bold text-navy">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-blue">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className={text}>
          두 회사의 제안을 견줄 때는 <Link href="/calc/offer-compare" className={link}>이직 오퍼 실수령 비교</Link>에 넣어 보세요. 중소기업에 들어가는 청년은 소득세를 덜 낼 수 있습니다:{" "}
          <Link href="/calc/smb-income-tax-break" className={link}>중소기업 취업자 소득세 감면</Link>.
        </p>
      </section>

      <EntryTable
        id="entry-late-twenties-all"
        title="20대 후반 연봉: 회사 크기와 학력별"
        head={["일터의 직원 수", "대졸", "초대졸", "고졸"]}
        rows={LATE_TWENTIES_PAY_2025.map(([size, ...pays]) => [size, ...pays.map((pay) => <PayWithNet key={pay} manwon={pay} />)])}
        note="25~29세 상용직의 2025년 평균 연봉과 세후 월급입니다(고용노동부). 신입과 경력자가 함께 들어 있고 상여금과 초과수당을 더한 금액입니다."
      />

      <section aria-labelledby="entry-schooling-examples">
        <h2 id="entry-schooling-examples" className={h2}>고졸·초대졸 초봉을 밝힌 곳</h2>
        <ul className="mt-3 space-y-3 text-sm leading-6 text-muted-blue">
          {SCHOOLING_ENTRY_EXAMPLES.map(([company, href, who, year, pay, source, sourceHref]) => (
            <li key={company}>
              <Link href={href} className={link}>{company}</Link> <strong className="text-navy">{pay}</strong> · {who} ({year}년,{" "}
              <a href={sourceHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{source}</a>)
            </li>
          ))}
        </ul>
        <p className={text}>자리마다 교대 근무와 수당이 다르고 해도 달라서 순위로 매기지 않았습니다. 생산직 초봉은 <Link href="/guides/industry-best-jobs-2026" className={link}>생산직·사무직 연봉</Link>에 더 있습니다.</p>
      </section>

      <section aria-labelledby="entry-public">
        <h2 id="entry-public" className={h2}>공공기관과 대기업이 직접 밝힌 초봉</h2>
        <p className={text}>
          {`공공기관과 지방공기업 ${PUBLIC_ENTRY_2025.institutions}곳의 2025년 신입 초임은 가운데 값이 ${won(PUBLIC_ENTRY_2025.median)}입니다. 공기업만 보면 ${won(PUBLIC_ENTRY_2025.publicCompany)}, 지방공기업은 ${won(PUBLIC_ENTRY_2025.local)}입니다. 성과상여금을 넣은 곳과 뺀 곳이 섞여 있습니다.`}{" "}
          <Link href="/public-institutions" className={link}>기관별 초임 보기</Link>
        </p>
        <p className={text}>
          {`직원 1,000명 이상 회사 가운데 2025년 신입 초임을 보고서에 적은 곳을 ${COMPANY_STATED_ENTRY_2025.companies}곳 찾았습니다. ${won(COMPANY_STATED_ENTRY_2025.lowest)}에서 ${won(COMPANY_STATED_ENTRY_2025.highest)} 사이이고, 가운데 값은 약 ${won(Math.round(COMPANY_STATED_ENTRY_2025.median / 10) * 10)}입니다. 초봉을 밝힌 회사만이라 대기업 평균은 아닙니다.`}{" "}
          <Link href="/new-employee-salary-2026" className={link}>회사별 신입 초봉 보기</Link>
        </p>
      </section>

      <EntryTable
        id="entry-midsize-years"
        title="중견기업 초봉, 해마다"
        head={["해", "대졸", "초대졸", "고졸"]}
        rows={MIDSIZE_ENTRY.map(([year, ...pays]) => [`${year}년`, ...pays.map((pay) => <PayWithNet key={pay} manwon={pay} />)])}
        note="산업통상부 중견기업 기본통계의 신입 초임 평균입니다. 세후 월급은 모두 같은 요율로 셈했습니다."
      />

      <section aria-labelledby="entry-same-source">
        <h2 id="entry-same-source" className={h2}>세 규모를 한 자료로 보면</h2>
        <p className={text}>
          {`잡코리아 이력서 자료에서 1년차까지의 평균 연봉은 대기업 ${won(FIRST_YEARS[1])}, 중견기업 ${won(FIRST_YEARS[2])}, 중소기업 ${won(FIRST_YEARS[3])}입니다(2026년 11월 발표). 회사가 정한 초봉이 아니라 사람들이 적은 연봉이고 학력을 나누지 않았습니다.`}{" "}
          2년차부터의 금액은 <Link href="/guides/big-corp-vs-mid-2026" className={link}>대기업·중견기업·중소기업 평균 연봉</Link>에 있습니다.
        </p>
        <p className={text}>
          {`사람인이 2025년 8월 기업 371곳의 하반기 채용 계획을 물었을 때 신입 평균 초봉은 ${won(SARAMIN_ENTRY_2025)}이었습니다. 신입을 뽑는 곳은 그 가운데 약 40%입니다. 2023년 8월과 2024년 2월에 졸업해 2024년 말 직장에 다니던 사람의 월평균 소득은 전문대 ${GRADUATE_MONTHLY_2024.junior}만원, 4년제 대학 ${GRADUATE_MONTHLY_2024.college}만원이었습니다(교육부).`}
        </p>
        <p className={text}>
          입사한 뒤의 연봉은 <Link href="/career-stages-2026" className={link}>연령별 평균 연봉</Link>과{" "}
          <Link href="/salary-db/ranking" className={link}>대기업 연봉 순위</Link>에서, 전체 직장인 가운데 내 자리는{" "}
          <Link href="/fun/salary-rank" className={link}>내 연봉 순위 계산기</Link>에서 볼 수 있습니다.
        </p>
      </section>

      <EntryTable
        id="entry-first-job"
        title="첫 직장에서 받은 월급"
        head={["첫 직장의 월급", "15~29세 비율"]}
        rows={FIRST_JOB_MONTHLY_2026.map(([band, share]) => [band, `${share.toFixed(1)}%`])}
        note="2026년 5월 조사에서 첫 일자리에 들어갈 때의 월급입니다(국가데이터처). 들어간 해가 사람마다 다르고 짧게 일하는 일자리도 들어 있습니다."
      />

      <section aria-labelledby="entry-sources">
        <h2 id="entry-sources" className={h2}>출처</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-blue">
          <li><Out href={LINK.kefEntry}>경총 우리나라 대졸 초임 분석</Out>(경향신문 2025-01-12, 2023년 기준). 2024년 기준 자료는 구매력평가 달러로만 나와 싣지 않았습니다</li>
          <li><Out href={LINK.midsize}>산업통상부 중견기업 기본통계</Out>(2025-12-30, 2024년 기준). 직원 수와 상관없이 회사마다 한 번씩 센 평균입니다</li>
          <li>고용노동부 고용형태별근로실태조사(2025년 6월): <Out href={LINK.career}>경력별</Out>, <Out href={LINK.sizeSchoolingAge}>회사 크기·학력·나이별</Out> 임금</li>
          <li><Out href={LINK.jobkorea}>잡코리아 2027 연봉 벤치마크 리포트</Out> · 사람인 조사(<Out href={LINK.saraminEntry}>한경매거진 2025-08-11</Out>)</li>
          <li><Out href={LINK.alio}>알리오</Out>·클린아이 2025년 결산 공시 · <Out href={LINK.graduates}>교육부 졸업자 취업통계</Out>(2024년) · <Out href={LINK.firstJob}>경제활동인구조사 청년층 부가조사</Out>(2026년 5월)</li>
        </ul>
        <p className={text}>{`모두 2026년 12월 26일에 확인했습니다. 세후 월급은 ${NET_BASIS}으로 셈한 머니샐러리의 계산입니다. 표마다 세는 사람과 해가 달라 서로 빼서 차이를 내면 안 됩니다.`}</p>
      </section>
    </div>
  );
}

function Out({ href, children }: { href: string; children: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{children}</a>;
}
