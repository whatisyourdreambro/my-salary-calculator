// src/app/earned-income-credit/EitcArticle.tsx
//
// 근로장려금 계산기의 마지막 광고 아래 글(2026-12-27). 서버에서 그려 page.tsx 가 계산기(클라이언트)에 children 으로 넘긴다 — 브라우저로 가는 코드가 없다.
//
//  - 이 쪽이 맡는 물음은 '얼마'다: 소득별 금액, 어느 해 소득으로 셈하나, 반기로 나누면 얼마씩인가, 늦으면 얼마인가, 우리 집은 어느 가구인가.
//    신청하는 곳, 서류, 지급 조회, 적게 나온 까닭, 재산을 세는 법은 /guides/earned-income-credit-2026 이 맡는다. 같은 답을 두 쪽에 쓰지 않는다.
//  - 금액은 모두 src/lib/eitc.ts 가 셈한다(eitc2027.test.ts 가 국세청 산정표 447줄과 글의 금액을 견준다).
//
// 2026-12-27 직접 연 자료
//  - 국가법령정보센터: 조세특례제한법 법률 제22152호(2027-01-01 시행) 제100조의3~제100조의10·부칙 제61조, 같은 법 시행령 제100조의2~제100조의9·별표 11(2025-02-28 개정),
//    국세기본법 제5조(기한이 공휴일이면 다음 날), 소득세법 제12조(실업급여·육아휴직 급여 비과세), 소득세법 법률 제22151호 제129조 제1항 제3호·부칙 제16조
//    (사업소득 원천징수는 2027년 1월 1일 지급분부터 2%, 지방소득세를 더해 2.2% — 의료보건 용역·보험모집·방문판매·음료품 배달은 3.3% 그대로).
//  - 국세청 누리집: 신청자격(7783), 심사 및 지급(7784), 신청기간(238977). 보도자료: 2026-12-17(상반기분 지급), 11-02(기한 후 신청, 2027-01-15 지급),
//    09-01(반기 신청 — 9월을 놓치면 3월이나 5월, 100%), 08-27(정기분 지급), 06-25(하반기분 지급), 04-30(정기 신청 — 업종별 조정률 사례), 03-02(하반기분 신청).
//  - 국세상담센터 자주 묻는 Q&A(2026년 5월 정기·9월 반기): 부모·형제·사실혼·이혼, 일용직, 3.3%, 미등록 사업자, 퇴사자, 15만원 미만.
//  - 2025년 지급일: 한국세정신문(12-18), 아시아경제(8-28), 아주경제(6-26). 2024년 9월 19일까지 받은 전례: 정책브리핑, 한국세정신문.
//
// 다시 볼 날: 2027년 2월쯤 시행령 별표 11 개정(2027년 산정표 — eitc.ts 와 견준다), 6월·8월·12월 실제 지급일, 8월 말 국세청의 9월 신청 기간 안내(추석 때문에 17일까지로 보았다).

import { Fragment, type ReactNode } from "react";
import { DENSE_CELLS, PayLink, PayList, PaySection, PayTable } from "@/components/PayArticle";
import { EITC_DUAL_MIN, EITC_HOUSEHOLDS, EITC_RULES, EITC_YEARS, eitcResult, eitcTableAmount, type EitcHousehold, type EitcYear } from "@/lib/eitc";

const NAMES: Record<EitcHousehold, string> = { single: "단독", "one-earner": "홑벌이", "dual-earner": "맞벌이" };

/** 1016000 → "101만 6천원", 965200 → "96만 5,200원" */
function koWon(won: number): string {
  const rest = won % 10_000;
  const man = `${Math.floor(won / 10_000).toLocaleString("en-US")}만`;
  if (rest === 0) return `${man}원`;
  return rest % 1_000 === 0 ? `${man} ${rest / 1_000}천원` : `${man} ${rest.toLocaleString("en-US")}원`;
}

/** 재산이 1억 7천만원 미만일 때 한 해에 받는 금액 */
const due = (household: EitcHousehold, income: number, year: EitcYear) => eitcResult({ income, property: 0, household, year });
const pay = (household: EitcHousehold, income: number, year: EitcYear) => koWon(due(household, income, year).amount);
const more = (household: EitcHousehold, income: number) => koWon(due(household, income, 2027).amount - due(household, income, 2026).amount);
/** 월평균 — 만원 아래는 버린다 */
const monthly = (year: EitcYear) => EITC_HOUSEHOLDS.map((h) => Math.floor(EITC_RULES[year][h].maxIncome / 12));

const [single1400, single1400Next] = [due("single", 1400, 2026), due("single", 1400, 2027)];
const [avg26, avg27] = [monthly(2026), monthly(2027)];

/** 법 제100조의5 제1항의 표 — 가구와 소득 연도마다 [이름, 늘어나는 구간, 줄어드는 구간] */
const FORMULAS = EITC_HOUSEHOLDS.flatMap((h) =>
  EITC_YEARS.map((year) => {
    const { maxBenefit, maxIncome, peakStart, peakEnd } = EITC_RULES[year][h];
    const end = `${peakEnd.toLocaleString("en-US")}만원`;
    return [
      `${NAMES[h]} ${year}년`,
      `${peakStart}만원까지: 소득 × ${maxBenefit}/${peakStart}`,
      `${end}부터: ${maxBenefit}만원 − (소득 − ${end}) × ${maxBenefit}/${(maxIncome - peakEnd).toLocaleString("en-US")}`,
    ];
  }),
);
/** 산정표로 올리기 전의 금액 — 2026년 소득 1,400만원 단독가구 */
const beforeTable = Math.round((165 - ((1400 - 900) * 165) / 1300) * 10_000);

/** 산정표에서 100만원마다 — 만원 단위 한 자리("101.6"), 받지 못하면 "-" */
function AmountTable({ year, when, open }: { year: EitcYear; when: string; open?: boolean }) {
  const last = Math.max(...EITC_HOUSEHOLDS.map((h) => EITC_RULES[year][h].maxIncome));
  const incomes = Array.from({ length: last / 100 - 1 }, (_, i) => (i + 1) * 100);
  return (
    <details open={open} className="rounded-xl border border-canvas-200">
      <summary className="cursor-pointer px-4 py-3 font-bold text-navy">
        {year}년 소득분 산정표 <span className="whitespace-nowrap font-normal text-muted-blue">({when})</span>
      </summary>
      <div className="px-3 pb-3 sm:px-4">
        <table className="ms-tight-table w-full text-right leading-5 tabular-nums">
          <caption className="pb-1 text-right text-xs">단위: 만원</caption>
          <thead>
            <tr className="border-b-2 border-canvas-200 text-navy">
              {["연 소득", "월평균", ...EITC_HOUSEHOLDS.map((h) => NAMES[h])].map((name, i) => (
                <th key={name} scope="col" className={`px-2 py-2 font-bold ${i ? "text-right" : "text-left"}`}>{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {incomes.map((income) => (
              <tr key={income} className={`border-b ${income % 500 === 0 ? "border-canvas-200" : "border-canvas-100"}`}>
                <th scope="row" className="px-2 py-1 font-bold text-navy">{income.toLocaleString("en-US")}</th>
                <td className="px-2 py-1">{Math.round(income / 12)}</td>
                {EITC_HOUSEHOLDS.map((h) => {
                  const won = eitcTableAmount(income, h, year);
                  const top = won === EITC_RULES[year][h].maxBenefit * 10_000;
                  return (
                    <td key={h} className={`px-2 py-1 ${top ? "font-bold text-electric" : won ? "text-navy" : ""}`}>
                      {won ? (won % 10_000 ? (won / 10_000).toFixed(1) : won / 10_000) : "-"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

const Question = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <h3 className="text-base font-bold text-navy">{title}</h3>
    <p className="mt-1">{children}</p>
  </div>
);

/** 출처 — [이름, 주소] */
const SOURCES: ReadonlyArray<readonly [string, string]> = [
  ["조세특례제한법 제100조의3·제100조의5~제100조의8, 부칙 제61조(2026년 12월 22일 공포)", "https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)"],
  ["같은 법 시행령 별표 11 근로장려금산정표", "https://www.law.go.kr/법령별표서식/(조세특례제한법시행령,별표11)"],
  ["시행령 제100조의9(15만원 미만, 환수)", "https://www.law.go.kr/법령/조세특례제한법시행령/제100조의9"],
  ["국세기본법 제5조(기한의 특례)", "https://www.law.go.kr/법령/국세기본법/제5조"],
  ["소득세법 제12조(비과세소득)", "https://www.law.go.kr/법령/소득세법/제12조"],
  ["소득세법 제129조(2027년부터 2.2%)", "https://www.law.go.kr/법령/소득세법/(22151,20261222)"],
  ["국세청 신청자격", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2452&cntntsId=7783"],
  ["국세청 심사 및 지급", "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2453&cntntsId=7784"],
  ["국세청 2026년 12월 17일 지급", "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356796"],
  ["국세청 기한 후 신청(2026년 11월 2일)", "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1355806"],
  ["국세청 9월 신청과 놓쳤을 때(2026년 9월 1일)", "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1354576"],
  ["국세청 8월 27일 지급", "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1354474"],
  ["국세청 6월 25일 지급", "https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1352836"],
  ["국세상담센터 가구 구분 문답", "https://call.nts.go.kr/call/qna/selectQnaInfo.do?mi=13043&ctgId=CTG12124"],
  ["2025년 12월 18일 지급(한국세정신문)", "https://www.taxtimes.co.kr/news/article.html?no=272913"],
  ["2025년 8월 28일 지급(아시아경제)", "https://www.asiae.co.kr/article/2025082809532483987"],
  ["2025년 6월 26일 지급(아주경제)", "https://www.ajunews.com/view/20250626151615590"],
  ["2024년 9월 19일까지 신청(정책브리핑)", "https://m.korea.kr/multi/visualNewsView.do?newsId=148933692"],
];

const CARD = "!rounded-2xl shadow-sm";

export default function EitcArticle() {
  return (
    <>
      <PaySection id="amounts" title="근로장려금 산정표: 연 소득별 금액" className={CARD}>
        <p>
          바로 찾기:{" "}
          {([["household", "가구 유형"], ["calendar", "2027년 달력"], ["split", "반기로 받을 때"], ["missed", "놓쳤을 때"], ["formula", "계산식"], ["eic-2027", "2027년에 오르는 기준"]] as const).map(([id, name], i) => (
            <Fragment key={id}>
              {i > 0 && ", "}
              <a href={`#${id}`} className="whitespace-nowrap font-bold text-electric hover:underline">{name}</a>
            </Fragment>
          ))}
        </p>
        <p>
          2026년에 1,400만원을 번 단독가구는 <strong className="text-navy">{pay("single", 1400, 2026)}</strong>, 둘이 합쳐 3,900만원을 번 맞벌이 부부는{" "}
          <strong className="text-navy">{pay("dual-earner", 3900, 2026)}</strong>을 받습니다. 2027년에 같은 돈을 벌면 {pay("single", 1400, 2027)}과 {pay("dual-earner", 3900, 2027)}입니다.
          가구원 재산이 1억 7천만원 미만일 때의 금액이고, 그 이상이면 절반, 2억 4천만원부터는 없습니다.
        </p>
        <AmountTable year={2026} when="2027년 3월·5월 신청" open />
        <AmountTable year={2027} when="2027년 9월 신청부터" />
        <PayList>
          <li>소득은 세전이고, 부부는 두 사람 것을 합칩니다. 101.6은 101만 6천원입니다.</li>
          <li>대상인지 볼 때는 이자, 배당, 연금, 기타소득도 더합니다. 금액을 셈할 때는 일해서 번 돈만 넣습니다.</li>
          <li>
            월급으로 어림하면 2026년에는 한 달 평균이 단독 {avg26[0]}만원, 홑벌이 {avg26[1]}만원, 맞벌이 합계 {avg26[2]}만원을 넘지 않아야 합니다. 2027년에는 {avg27[0]}만원, {avg27[1]}만원,{" "}
            {avg27[2]}만원입니다.
          </li>
          <li>
            3.3%를 떼고 받은 돈(알바, 프리랜서)은 떼기 전 금액의 90%로 셈합니다. 1,400만원을 벌었다면 1,260만원으로 보아 2026년 소득분이 {pay("single", 1260, 2026)}입니다. 2027년에 받는 돈은 대부분
            2.2%를 떼지만 셈은 같습니다. 보험 모집, 방문판매, 음료 배달, 의료 용역은 2027년에도 3.3%입니다.
          </li>
          <li>가게를 하면 매출에 업종별 비율(소매업 25%, 음식점 40% 등)을 곱합니다.</li>
          <li>
            18세 미만 자녀가 있으면 <PayLink href="/guides/earned-income-credit-2026">자녀장려금</PayLink>이 따로 나옵니다. 부부 소득이 7,000만원 미만이면 한 명에 50만~100만원입니다.
          </li>
        </PayList>
        <p className="text-xs leading-5">
          2026년 표는 국세청이 쓰는 산정표(소득 10만원마다 한 줄)에서 100만원마다 옮긴 금액입니다. 2027년 소득분 산정표는 2026년 12월 27일까지 나오지 않아, 바뀐 법의 계산식을 같은 방법으로 셈했습니다. 나온
          뒤에 조금 달라질 수 있습니다.
        </p>
      </PaySection>

      <PaySection id="calendar" title="2027년 신청과 지급 달력" className={CARD}>
        <p>
          2027년에는 신청이 세 번 있습니다. 3월과 5월은 2026년 소득분이라 종전 금액이고, 9월은 2027년 소득분이라 오른 금액(단독 180만원, 홑벌이 310만원, 맞벌이 360만원까지)입니다.
        </p>
        <PayTable
          text
          dense
          label="2027년 근로장려금 신청과 지급 달력"
          head={["신청", "소득", "지급 기한", "2026년에 준 날", "2025년에 준 날"]}
          rows={[
            ["3월 1~15일", "2026년", "6월 30일", "6월 25일", "6월 26일"],
            ["5월 1~31일", "2026년", "9월 30일", "8월 27일", "8월 28일"],
            ["6월 1일~|11월 30일", "2026년", "4개월 안", "-", "-"],
            ["9월 1~17일", "2027년", "12월 말", "12월 17일", "12월 18일"],
          ]}
        />
        <PayList>
          <li>6월 1일부터는 늦은 신청이라 95%만 받습니다. 2026년 11월에 늦게 신청한 사람의 지급 예정일은 2027년 1월 15일입니다.</li>
          <li>9월에 신청하면 12월에 35%, 이듬해 6월에 나머지가 들어옵니다.</li>
          <li>
            9월 신청은 법에 15일까지로 적혀 있지만 그날이 추석이라, 연휴가 끝난 17일(금)까지로 늘어납니다(국세기본법 제5조). 2024년에도 추석 때문에 19일까지 받았습니다.
          </li>
        </PayList>
        <p>
          어디서 어떻게 신청하는지는 <PayLink href="/guides/earned-income-credit-2026">근로장려금 신청기간과 지급일</PayLink>에 있습니다.
        </p>
      </PaySection>

      <PaySection id="split" title="반기 신청 금액: 12월 35%, 6월 65%" className={CARD}>
        <p>
          한 해에 받는 돈은 정기 신청과 같고, 두 번에 나눠 들어옵니다. 2027년에 달마다 고르게 벌어 1,400만원이 되는 단독가구({koWon(single1400Next.amount)})라면 이렇습니다.
        </p>
        <PayTable
          label="반기 신청과 정기 신청의 입금액, 2027년 소득 1,400만원 단독가구"
          head={["들어오는 때", "9월에 신청 (반기)", "이듬해 5월에 신청 (정기)"]}
          rows={[
            ["2027년 12월", `${single1400Next.december.toLocaleString("en-US")}원`, "-"],
            ["2028년 6월", `${(single1400Next.amount - single1400Next.december).toLocaleString("en-US")}원`, "-"],
            ["2028년 8~9월", "-", `${single1400Next.amount.toLocaleString("en-US")}원`],
            ["합계", `${single1400Next.amount.toLocaleString("en-US")}원`, `${single1400Next.amount.toLocaleString("en-US")}원`],
          ]}
        />
        <PayList>
          <li>반기는 본인과 배우자가 모두 월급이나 일당만 받은 집이 고를 수 있습니다. 가게를 하거나 2.2%(일부는 3.3%)를 떼고 받은 돈이 있으면 9월에 신청해도 이듬해 5월에 신청한 것으로 보고 8~9월에 줍니다.</li>
          <li>
            2026년에 달마다 고르게 벌어 1,400만원이 된 단독가구가 2026년 9월에 신청했다면 12월에 {single1400.december.toLocaleString("en-US")}원, 2027년 6월에{" "}
            {(single1400.amount - single1400.december).toLocaleString("en-US")}원입니다.
          </li>
          <li>12월 몫이 15만원보다 적으면 12월에는 나오지 않고 이듬해 6월에 한꺼번에 나옵니다.</li>
          <li>12월 몫은 상반기 월급을 한 해치로 늘려 셈한 금액입니다. 6월에 정산해 보니 소득이나 재산이 더 많아 한 해 금액이 12월 몫보다 적으면 차이를 돌려줘야 합니다.</li>
        </PayList>
      </PaySection>

      <PaySection id="missed" title="9월이나 5월 신청을 놓쳤다면" className={CARD}>
        <p>
          9월을 놓쳤으면 이듬해 3월이나 5월에 신청하세요. 금액은 깎이지 않습니다. 2026년 9월에 못 했다면 2027년 3월에 신청해서 6월에 한 해치를 모두 받습니다. 2026년에 1,400만원을 번 단독가구라면 이렇습니다.
        </p>
        <PayTable
          label="신청한 때에 따라 받는 금액, 2026년 소득 1,400만원 단독가구"
          head={["신청하는 때", "받는 비율", "금액"]}
          rows={[
            ["2027년 3월 1~15일", "100%", `${single1400.amount.toLocaleString("en-US")}원`],
            ["2027년 5월 1~31일", "100%", `${single1400.amount.toLocaleString("en-US")}원`],
            ["2027년 6월 1일~|11월 30일", "95%", `${single1400.late.toLocaleString("en-US")}원`],
            ["2027년 12월 1일부터", "신청 안 됨", "0원"],
          ]}
        />
        <p>2026년 9월에 이미 신청한 사람은 3월과 5월에 다시 신청하지 않아도 됩니다. 12월에 35%를 받았다면 6월에 나머지를 받습니다.</p>
      </PaySection>

      <PaySection id="household" title="단독·홑벌이·맞벌이 기준" className={CARD}>
        <p>가구 유형은 12월 31일의 가족관계와 주소로 정합니다. 소득은 본인과 배우자 것만 보고, 재산은 같이 사는 부모와 자녀 것까지 합칩니다.</p>
        <PayTable
          text
          label="사는 모습에 따른 가구 유형과 합치는 소득·재산"
          head={["12월 31일에", "가구", "소득", "재산"]}
          rows={[
            ["혼자 산다", NAMES.single, "본인", "본인"],
            ["형제나 친구와 산다", NAMES.single, "본인", "본인"],
            ["70세 미만 부모와 산다", NAMES.single, "본인", "본인과 부모"],
            ["70세 이상 부모와 산다", `${NAMES["one-earner"]}\u2060*`, "본인", "본인과 부모"],
            ["배우자 없이 18세 미만 자녀를 키운다", NAMES["one-earner"], "본인", "본인과 자녀"],
            ["부부, 한 명이 300만원 미만", NAMES["one-earner"], "부부", "부부와 같이 사는 부모·자녀"],
            ["부부, 둘 다 300만원 이상", NAMES["dual-earner"], "부부", "부부와 같이 사는 부모·자녀"],
          ]}
        />
        <p className="text-xs leading-5">
          * 조부모도 같습니다. 각각의 연 소득금액이 100만원 이하이고 주민등록도 함께 되어 있을 때입니다. 아니면 단독입니다. 2026년 소득은 1956년 12월 31일까지 태어난 분을 70세 이상으로 봅니다. 같이 사는 부모나 자녀가
          중증장애인이면 나이를 보지 않습니다.
        </p>
        <Question title="부모님과 같이 살 때">
          신청할 수 있습니다. 부모님이 버는 돈은 보지 않지만 재산은 합칩니다. 한집에 살면 세대를 나눴어도 합치고, 합계가 2억 4천만원 이상이면 받지 못합니다. 부모님도 신청하면 한 사람만 받습니다.
        </Question>
        <Question title="알바만 했을 때">
          받을 수 있습니다. 하루 일하고 받은 일당도, 3.3%나 2.2%를 떼고 받은 돈도 됩니다. 4대보험에 들지 않았어도 됩니다. 나이 제한은 없지만, 18세 미만이고 부모의 부양자녀면 본인은 신청하지 못합니다. 사업자등록이
          없는 사장이나 부모님에게 받은 월급은 장려금을 셈하는 소득에서 빠집니다.
        </Question>
        <Question title="연말에 직장이 없을 때">
          그해에 일해서 번 돈이 있으면 신청할 수 있습니다. 퇴직금, 실업급여, 육아휴직 급여는 소득에 넣지 않습니다. 반대로 12월 31일에 다니는 회사의 월급이 평균 500만원 이상이면 한 해 소득이 적어도 부부 모두 받지
          못합니다.
        </Question>
        <Question title="결혼하거나 이혼했을 때">
          12월 31일에 혼인신고가 되어 있으면 부부로 보고 그해 두 사람의 소득을 모두 합칩니다. 각각 900만원을 번 두 사람은 2026년 소득이면 따로 {koWon(due("single", 900, 2026).amount * 2)}, 부부이면{" "}
          {pay("dual-earner", 1800, 2026)}입니다. 2027년 소득은 어느 쪽이든 {pay("dual-earner", 1800, 2027)}입니다. 혼인신고를 하지 않았으면 각자 신청하고, 따로 살아도 이혼하지 않았으면 부부입니다.
        </Question>
      </PaySection>

      <PaySection id="formula" title="근로장려금 계산식" className={CARD}>
        <p>
          소득이 적은 구간에서는 벌수록 늘고, 가운데에서는 최대액을 받고, 그 뒤로는 벌수록 줄어듭니다. 2026년에 1,400만원을 번 단독가구는 165만원 − (1,400만원 − 900만원) × 165/1,300 = {koWon(beforeTable)}이고,
          산정표가 1,000원 단위로 올려 {pay("single", 1400, 2026)}입니다.
        </p>
        <PayTable text dense label="가구와 소득 연도에 따른 근로장려금 계산식" head={["가구, 소득 연도", "소득이 적을 때", "소득이 많을 때"]} rows={FORMULAS} />
        <p className="text-xs leading-5">홑벌이의 소득이 400만원보다 적으면 단독 금액이 조금 더 많아서, 산정표에는 그 금액이 적혀 있습니다.</p>
      </PaySection>

      <PaySection id="eic-2027" title="2027년 소득분부터 오르는 기준" className={CARD}>
        <p>
          2027년에 번 돈부터 받는 사람과 금액이 함께 늘어납니다. 2027년 9월 반기 신청과 2028년 5월 정기 신청부터 적용됩니다. 소득이 같아도 1,400만원 단독가구는 {more("single", 1400)}, 2,400만원 홑벌이는{" "}
          {more("one-earner", 2400)}, 3,900만원 맞벌이는 {more("dual-earner", 3900)}을 더 받습니다.
        </p>
        <div className="overflow-x-auto">
          <table className={`ms-tight-table w-full break-keep text-right text-sm leading-6 ${DENSE_CELLS}`}>
            <caption className="sr-only">2026년과 2027년 소득분의 근로장려금 기준</caption>
            <thead>
              <tr className="border-b-2 border-canvas-200 text-navy">
                <th scope="col" className="px-2 py-3 text-left font-black">가구</th>
                <th scope="col" className="px-2 py-3 text-right font-black">2026년 소득분</th>
                <th scope="col" className="px-2 py-3 text-right font-black">2027년 소득분</th>
              </tr>
            </thead>
            <tbody>
              {EITC_HOUSEHOLDS.map((h) => (
                <tr key={h} className="border-b border-canvas-100 align-top">
                  <th scope="row" className="px-2 py-2.5 text-left font-bold text-navy">{NAMES[h]}</th>
                  {([2026, 2027] as const).map((year) => {
                    const { maxBenefit, maxIncome, peakStart, peakEnd } = EITC_RULES[year][h];
                    return (
                      <td key={year} className={`px-2 py-2.5 ${year === 2027 ? "text-navy" : ""}`}>
                        {[`최대 ${maxBenefit}만원`, `소득 ${maxIncome.toLocaleString("en-US")}만원 미만`, `최대액은 ${peakStart}~${peakEnd.toLocaleString("en-US")}만원`].map((line, i) => (
                          <Fragment key={line}>
                            {i > 0 && <br />}
                            {i === 0 ? <strong>{line}</strong> : line}
                          </Fragment>
                        ))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>재산 기준(2억 4천만원 미만, 1억 7천만원 이상은 절반)과 맞벌이의 뜻(각각 300만원 이상이라 합계 {EITC_DUAL_MIN}만원 이상)은 그대로입니다.</p>
        <p className="text-xs leading-5">
          출처:{" "}
          {SOURCES.map(([name, href], i) => (
            <Fragment key={href}>
              {i > 0 && " · "}
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-electric hover:underline">{name}</a>
            </Fragment>
          ))}{" "}
          (2026년 12월 27일 확인)
        </p>
      </PaySection>
    </>
  );
}
