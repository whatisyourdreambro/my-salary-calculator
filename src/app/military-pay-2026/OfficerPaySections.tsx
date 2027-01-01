// /military-pay-2026 전체 봉급표 아래 글 — 간부 세후, 월급날과 정근수당, 초급간부 인상률, 수당 개정.
// 본문 칼럼의 마지막 광고(CoupangBanner) 아래, <MilitaryPayFullTable /> 다음에만 둔다. 금액은 봉급표에서 렌더할 때 셈한다
// (src/lib/militaryNetPay.ts). 봉급 글은 2027년 별표 13 이 militaryPayFull.ts 에 들어오면(scripts/law_pay_tables.py 2027),
// 수당 글은 ALLOWANCE_DECREE_2027 을 채우면 확정 내용으로 바뀐다.
import { PayLink, PayList, PaySection, PayTable } from "@/components/PayArticle";
import { RAISE_2027_BUDGET } from "@/lib/civilServantPay";
import { CIVIL_RULES_2027 } from "@/lib/civilServantAllowances2027";
import { ALLOWANCE_DRAFT_NOTICE_URL } from "@/lib/payForecast2027";
import { PAY_FULL_2027, ratePct } from "@/lib/payTablesFull2027";
import { ALLOWANCE_2027_CONFIRMED, RULES_IN_FORCE_2027, man, risePct, won } from "@/lib/publicPay2027";
import { ENLISTED_PAY, MILITARY_2027_CONFIRMED, MILITARY_MEAL, MILITARY_YEAR, militaryPayOf, officerPay, officerUnitPrices, type OfficerPayCase, type OfficerRank } from "@/lib/militaryNetPay";

/** [계급, 호봉, 근무연수] — 평달은 시간외 정액분 10시간 */
const CASES: ReadonlyArray<readonly [OfficerRank, number, number]> = [
  ["하사", 1, 0], ["하사", 3, 2], ["하사", 5, 4],
  ["중사", 3, 5], ["중사", 5, 7], ["중사", 10, 12],
  ["상사", 5, 11], ["상사", 10, 16],
  ["소위", 1, 0], ["중위", 2, 2], ["대위", 3, 5], ["대위", 7, 9],
];
const inYear = { year: MILITARY_YEAR, rules: MILITARY_2027_CONFIRMED ? RULES_IN_FORCE_2027 : undefined };
const pay = (rank: OfficerRank, hobong: number, years: number, hours = 10) => officerPay({ rank, hobong, years, hours }, inYear);

function NetTable() {
  const ownRates = MILITARY_2027_CONFIRMED ? "보험료는 2027년 요율, 세금은 2026년 간이세액표입니다." : "보험료 요율과 간이세액표도 2026년 것입니다.";
  return (
    <PaySection id="officer-net" title={`하사·중사·소위·대위, 세금 떼면 얼마 (${MILITARY_YEAR}년 봉급)`}>
      <p>
        {`${MILITARY_YEAR}년 봉급으로 계산한 평달 세후는 하사 1호봉 약 ${man(pay("하사", 1, 0).net)}만원, 소위 1호봉 약 ${man(pay("소위", 1, 0).net)}만원, 대위 3호봉 약 ${man(pay("대위", 3, 5).net)}만원입니다. 병사는 봉급에서 떼는 세금과 보험료가 없어 병장이면 ${won(ENLISTED_PAY.병장)}원을 그대로 받습니다.`}
      </p>
      <PayTable
        label={`${MILITARY_YEAR}년 군 간부 계급·호봉별 봉급과 세후 월급`}
        head={["계급·호봉", "근무연수", "봉급(원)", "평달 세후(만원)", "1월 정근수당(원)"]}
        rows={CASES.map(([rank, hobong, years]) => {
          const r = pay(rank, hobong, years);
          return [`${rank} ${hobong}호봉`, years === 0 ? "1년 미만" : `${years}년`, won(r.pay), man(r.net), won(r.jeonggeunEach)];
        })}
      />
      <p>
        본인 1명 기준으로 대략 계산한 금액입니다. 봉급에 직급보조비, {`급식비 월 ${won(MILITARY_MEAL[MILITARY_YEAR])}원`}, 정근수당 가산금, 시간외근무 10시간을 더하고 군인연금 기여금 7%,
        건강보험료, 소득세를 뺐습니다. 소위와 중위는 의무복무가 3년 이하인 단기복무 장교로 보아 정근수당 가산금을 넣지 않았습니다. {ownRates}
      </p>
      <PayList>
        <li>관사나 간부숙소를 쓰지 않으면 주택수당 16만원이 더 나옵니다. 세후로는 12만~14만원쯤입니다.</li>
        <li>
          급식비는 부대 밖에 사는 간부가 받는 돈입니다. 국회를 통과한 <PayLink href="https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792063">2027년 국방예산</PayLink>에서
          2026년 월 13만7,000원이 2027년 16만원으로 올랐습니다.
        </li>
        <li>
          비무장지대, 함정, 낙하산 강하처럼 근무지와 임무에 따라 붙는 수당은 <PayLink href="/job/soldier">직업군인 연봉</PayLink>에 정리했습니다.
        </li>
      </PayList>
    </PaySection>
  );
}

function Payday() {
  const third: OfficerPayCase = { rank: "하사", hobong: 3, years: 2 };
  const january = officerPay(third, { ...inYear, month: "january" });
  const kept = january.net - officerPay(third, inYear).net;
  return (
    <PaySection id="payday" title="2027년 군인 월급날과 1월에 더 들어오는 돈">
      <p>
        국방부와 소속 기관의 월급날은 매달 10일이고, 토요일이나 공휴일이면 그 전날로 당겨집니다(공무원보수규정 제20조·별표 30). 병사도 간부도 같은 날입니다.
      </p>
      <PayList>
        <li>
          <strong>1월 8일(금)</strong>: 10일이 일요일, 9일이 토요일이라 이틀 당겨집니다. 간부는 정근수당이 함께 나옵니다.
        </li>
        <li>
          <strong>2월 10일(수)</strong>: 설 연휴(2월 6~9일)가 끝난 다음 날입니다.
        </li>
        <li>
          <strong>3월 10일(수)</strong>
        </li>
      </PayList>
      <p>
        {`정근수당은 1월 1일에 복무 중이고 2026년 7~12월에 한 달 이상 봉급을 받은 간부에게 나옵니다. 근무연수가 2년 미만이면 봉급의 10%, 5년 미만 20%, 10년 이상이면 50%이고, 병으로 복무한 기간도 근무연수에 들어갑니다. ${MILITARY_2027_CONFIRMED ? "" : "2026년 봉급으로 치면 "}하사 3호봉(근무 2년)은 ${won(january.jeonggeunEach)}원이고, 세금만 더 떼므로 시간외수당이 없는 달이라면 세후로 약 ${won(kept)}원이 늘어납니다. 병사와 지원하지 않고 임용된 하사에게는 정근수당과 명절휴가비가 없습니다.`}
      </p>
      <p>
        {`설 명절휴가비는 봉급의 60%로, 하사 1호봉이면 ${won(pay("하사", 1, 0).holidayBonusEach)}원입니다. 설날(2월 7일)에 복무 중이면 받고, 날짜는 1월 23일부터 2월 22일 사이에서 소속 기관장이 정합니다.`}
      </p>
    </PaySection>
  );
}

/** 공포 뒤 — 2026년 표와 2027년 표를 칸마다 견준다 */
function RaiseConfirmed() {
  const ranks: readonly OfficerRank[] = ["하사", "중사", "소위", "중위", "상사", "대위"];
  const steps = [1, 3, 5] as const;
  const rate = (rank: OfficerRank, step: number) => (rank === "소위" && step > 3 ? null : risePct(militaryPayOf(rank, step, 2026), militaryPayOf(rank, step, 2027)));
  // 초급간부의 모든 칸이 공통 인상률보다 높을 때만 그렇게 말한다
  const common = Number(ratePct(PAY_FULL_2027?.commonRate ?? RAISE_2027_BUDGET));
  const juniorsAhead = ranks.slice(0, 4).every((rank) => steps.every((step) => rate(rank, step) === null || Number(rate(rank, step)) > common));
  const entry = pay("하사", 1, 0);
  return (
    <PaySection id="raise" title="2027년에 실제로 오른 비율">
      <p>{`${juniorsAhead ? "하사·중사, 소위·중위는 공통 인상률보다 더 올랐습니다. " : ""}2026년 표와 2027년 표를 칸마다 맞댄 결과입니다.`}</p>
      <PayTable
        label="2027년 군 간부 봉급 인상률"
        head={["계급", ...steps.map((step) => `${step}호봉`)]}
        rows={ranks.map((rank) => [rank, ...steps.map((step) => (rate(rank, step) === null ? "없음" : `${rate(rank, step)}%`))])}
      />
      <p>
        {`하사 1호봉의 한 달 보수는 봉급에 직급보조비 ${won(RULES_IN_FORCE_2027.sergeantPosition)}원, 급식비 16만원, 정근수당 가산금 3만원, 시간외 10시간, 명절휴가비와 정근수당의 한 달치를 더해 세전 약 ${won(Math.round(entry.annualGross / 12))}원입니다. 정부가 말한 '월 300만원'도 봉급이 아니라 이렇게 수당까지 더한 세전 금액입니다.`}
      </p>
    </PaySection>
  );
}

/** 공포 전 — 2026년에 5.9% 같은 '최대' 인상이 호봉마다 어떻게 나뉘었나(2025·2026년 별표 13 을 칸마다 견준 값) */
function RaiseForecast() {
  const base = Math.round((militaryPayOf("하사", 1, 2026) * 1.059) / 100) * 100;
  const target = officerPay({ rank: "하사", hobong: 1, years: 0, hours: 10 }, { year: 2027, rules: CIVIL_RULES_2027, pay: base });
  return (
    <PaySection id="raise" title="초급간부 '최대 5.9%' 인상, 2026년에는 이렇게 나뉘었다">
      <p>
        2027년 예산에는 하사·중사, 소위·중위 기본급을 최대 5.9% 올리는 돈이 담겼습니다. 2026년에도 초급간부는 공통 인상률 3.5%보다 더 올랐는데, 2025년과
        2026년 봉급표를 칸마다 맞대 보면 가장 많이 오른 6.6%는 1~2호봉에만 있었습니다.
      </p>
      <PayTable
        text
        label="2026년 군 간부 봉급 인상률"
        head={["계급", "2026년에 실제로 오른 비율"]}
        rows={[
          ["하사", "1~2호봉 6.6%, 10호봉 6.3%"],
          ["중사", "1호봉 6.6%, 3호봉 5.4%, 7호봉부터 3.5%"],
          ["소위", "1호봉 6.6%, 3호봉 6.1%"],
          ["중위", "1호봉 6.6%, 3호봉 4.9%, 5호봉부터 3.5%"],
          ["상사·원사·준위, 대위부터 장성", "모든 호봉 3.5%"],
        ]}
      />
      <p>
        {`2027년에 5.9%가 호봉마다 어떻게 나뉘는지는 공포된 표를 봐야 압니다. 정부가 말한 하사 1호봉 '월 300만원'도 봉급이 아니라 수당까지 더한 세전 금액입니다. 봉급을 5.9% 올려 ${won(base)}원으로 놓고 직급보조비 17만5,000원${ALLOWANCE_2027_CONFIRMED ? "" : "(개정안)"}, 급식비 16만원, 정근수당 가산금 3만원, 시간외 10시간, 그리고 명절휴가비와 정근수당의 한 달치를 더하면 ${won(Math.round(target.annualGross / 12))}원이 나옵니다. 정부가 발표한 내역은 아니고 이 페이지에서 맞춰 본 계산입니다.`}
      </p>
    </PaySection>
  );
}

function Allowances() {
  // 글은 수당규정만 보고 바뀌고, 단가는 별표 13 까지 들어와야 2027년 금액으로 셈한다(두 표는 다른 날 들어올 수 있다)
  const year = MILITARY_2027_CONFIRMED && ALLOWANCE_2027_CONFIRMED ? 2027 : 2026;
  const hour = (rank: OfficerRank) => won((year === 2027 ? officerUnitPrices(rank, 2027, RULES_IN_FORCE_2027) : officerUnitPrices(rank, 2026)).hour);
  const prices = `${year}년 1시간 단가는 하사 ${hour("하사")}원, 중사 ${hour("중사")}원, 상사 ${hour("상사")}원, 대위 ${hour("대위")}원입니다.`;
  return ALLOWANCE_2027_CONFIRMED ? (
    <PaySection id="draft-allowances" title="2027년 군인 수당에서 바뀐 것">
      <p>수당규정도 함께 개정돼 2027년 1월 1일 이후 지급분부터 적용됩니다.</p>
      <PayList>
        <li>
          <strong>하사 직급보조비</strong>: 월 16만5,000원에서 중사와 같은 17만5,000원으로 올랐습니다.
        </li>
        <li>
          <strong>시간외근무 단가</strong>
          {`: 대위·준위·원사·상사의 단가를 정하는 비율이 55%에서 60%로 올랐습니다. ${prices}`}
        </li>
        <li>
          <strong>비무장지대 수색·매복</strong>: 한 달에 네 번 이상 하는 사람이 군인 위험근무수당 갑종 대상에 새로 들어갔습니다.
        </li>
        <li>소령부터는 시간외근무수당 대상이 아닙니다.</li>
      </PayList>
    </PaySection>
  ) : (
    <PaySection id="draft-allowances" title="2027년 수당 개정안에서 군인에게 바뀌는 것">
      <p>
        인사혁신처가 2026년 12월 22일 예고한 <PayLink href={ALLOWANCE_DRAFT_NOTICE_URL}>수당규정 개정안</PayLink>의 내용입니다. 공포돼야 확정됩니다.
      </p>
      <PayList>
        <li>
          <strong>하사 직급보조비</strong>: 월 16만5,000원에서 중사와 같은 17만5,000원으로 오릅니다.
        </li>
        <li>
          <strong>시간외근무 단가</strong>
          {`: 대위·준위·원사·상사의 단가를 정하는 비율이 55%에서 60%로 오릅니다. 하사·중사·소위·중위는 이미 60%입니다. ${prices}`}
        </li>
        <li>
          <strong>비무장지대 수색·매복</strong>: 한 달에 네 번 이상 하는 사람이 군인 위험근무수당 갑종 대상에 새로 들어갑니다.
        </li>
        <li>소령부터는 시간외근무수당 대상이 아닙니다.</li>
      </PayList>
    </PaySection>
  );
}

export default function OfficerPaySections() {
  return (
    <>
      <NetTable />
      <Payday />
      {MILITARY_2027_CONFIRMED ? <RaiseConfirmed /> : <RaiseForecast />}
      <Allowances />
    </>
  );
}
