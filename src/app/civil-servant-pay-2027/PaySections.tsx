// /civil-servant-pay-2027 맨 아래 글 — 세후 표, 2026년보다 오른 금액, 시간외 단가, 9급 초임 보수의 내역, 적용 시점, 시작 호봉.
// 마지막 광고(MultiplexAd) 아래에만 둔다. 금액은 봉급표에서 렌더할 때 셈한다(src/lib/publicPay2027.ts) — 손으로 적지 않는다.
// 상태는 셋이다: 봉급표 공포 전(예상) → 봉급표만 공포(수당은 개정안) → 수당규정까지 공포. 글은 두 스위치
// PAY_FULL_2027(payTablesFull2027.ts)·ALLOWANCE_DECREE_2027(civilServantAllowances2027.ts)만 보고 바뀐다.
import { PayLink, PayList, PaySection, PayTable } from "@/components/PayArticle";
import { ALLOWANCE_DRAFT_NOTICE_URL, PAY_DRAFT_NOTICE_URL } from "@/lib/payForecast2027";
import { PAY_APPROVAL_2027, PAY_FULL_2027, ratePct } from "@/lib/payTablesFull2027";
import {
  ALLOWANCE_2027_CONFIRMED,
  GENERAL_ENTRY,
  GENERAL_ENTRY_2026,
  PAY_2027_DATE,
  RULES_DRAFT_2027,
  bonusPerMonth,
  man,
  manInt,
  monthlyAverage,
  payCase,
  payOf,
  risePct,
  risePctInt,
  unitPrices,
  won,
} from "@/lib/publicPay2027";

const CONFIRMED = PAY_FULL_2027 !== null;
const GRADES = ["9급", "8급", "7급", "6급", "5급"] as const;
const STEPS = [1, 3, 5, 10, 15, 20] as const;
const GUIDELINE_URL = "https://www.law.go.kr/행정규칙/공무원보수등의업무지침";
const box = "mx-auto max-w-3xl";

/** 급수·호봉별 평달 세후(만원) — 근무연수는 호봉보다 1년 적게, 시간외 정액분 10시간 */
function NetTable() {
  const [now, before] = [GENERAL_ENTRY.net, GENERAL_ENTRY_2026.net];
  return (
    <PaySection id="net-table" className={box} title={`2027년 급수·호봉별 세후 월급${CONFIRMED ? "" : " (예상)"}`}>
      <p>
        {CONFIRMED
          ? `${PAY_2027_DATE} 공포된 봉급표에 누구나 받는 수당을 더하고 연금 기여금과 건강보험료, 세금을 뺀 금액입니다. 9급 1호봉은 월 약 ${won(now)}원으로 같은 조건의 2026년 ${won(before)}원보다 ${won(now - before)}원 많습니다.`
          : `2026년 봉급에 예산 인상률 3.9%를 똑같이 넣고, 누구나 받는 수당을 더한 뒤 연금 기여금과 건강보험료, 세금을 뺀 금액입니다. 9급 1호봉은 월 약 ${won(now)}원으로 같은 조건의 2026년 ${won(before)}원보다 ${manInt(now - before)}만원쯤 많습니다.`}
      </p>
      <PayTable
        label="2027년 급수·호봉별 세후 월급(만원)"
        head={["호봉", ...GRADES]}
        rows={STEPS.map((step) => [`${step}호봉`, ...GRADES.map((name) => man(payCase({ name, hobong: step, years: step - 1, hours: 10 }).net))])}
      />
      <p>
        {`단위는 만원입니다. 봉급에 직급보조비, 정액급식비 16만원, 정근수당 가산금, 시간외근무 10시간을 더했습니다. 시간외 10시간은 한 달에 15일 이상 출근하면 따로 명령이 없어도 나오는 몫입니다. 가족은 본인 1명, 근무연수는 호봉보다 1년 적게 놓았고, ${
          CONFIRMED
            ? `보험료는 2027년 요율, 수당은 ${ALLOWANCE_2027_CONFIRMED ? 2027 : 2026}년 규정, 세금은 2026년 간이세액표를 썼습니다.`
            : "보험료는 2027년 요율, 수당과 간이세액표는 2026년 것을 썼습니다."
        }`}
      </p>
      <PayList>
        <li>
          연금 기여금은 실제로 이보다 클 수 있습니다. 기여금의 기준이 되는 기준소득월액에는 같은 직급의 평균 성과상여금과 초과근무수당도
          들어갑니다(공무원연금법 시행령 제4조).
        </li>
        <li>5급은 대부분 연봉제라 참고로만 보세요.</li>
        <li>시·도와 시·군·구의 지방공무원도 같은 봉급표를 씁니다(지방공무원 보수규정 제4조).</li>
        <li>
          가족수당이나 시간외 시간을 바꾼 금액은{" "}
          <PayLink href="/calc/civil-servant-net-pay#general">공무원 월급 실수령액 계산기</PayLink>에서 볼 수 있습니다.
        </li>
      </PayList>
    </PaySection>
  );
}

/** 호봉별 인상액과 인상률 — 공포 뒤에만 */
function RaiseTable({ commonRate }: { commonRate: number }) {
  const rate = (name: string, step: number) => risePct(payOf(name, step, 2026), payOf(name, step));
  const grade6 =
    rate("6급", 1) === rate("6급", 10) ? `1호봉과 10호봉 모두 ${rate("6급", 1)}%` : `1호봉이 ${rate("6급", 1)}%, 10호봉이 ${rate("6급", 10)}%`;
  return (
    <PaySection id="raise" className={box} title="내 호봉은 2026년보다 얼마 올랐나">
      <p>
        {`총보수 인상률은 ${ratePct(commonRate)}%이지만 급수와 호봉마다 오른 폭이 다릅니다. 9급은 1호봉이 ${rate("9급", 1)}%, 10호봉이 ${rate("9급", 10)}% 올랐고, 6급은 ${grade6} 올랐습니다. 단위는 원, 괄호 안은 인상률입니다.`}
      </p>
      <PayTable
        dense
        label="2026년보다 오른 월 봉급(원)과 인상률"
        head={["호봉", ...GRADES]}
        rows={STEPS.map((step) => [
          `${step}호봉`,
          ...GRADES.map((name) => `${won(payOf(name, step) - payOf(name, step, 2026))} (${rate(name, step)}%)`),
        ])}
      />
    </PaySection>
  );
}

/** 시간외근무 단가 — 수당규정이 공포되기 전에는 개정안대로 셈한 금액이라고 밝힌다 */
function OvertimeTable() {
  const before = (name: string) => unitPrices(name, 2026).hour;
  const after = (name: string) => unitPrices(name, 2027, RULES_DRAFT_2027).hour;
  const [b7, a7] = [before("7급"), after("7급")];
  const table = (column: string) => (
    <PayTable
      label="급수별 시간외근무 1시간 단가(원)"
      head={["급수", "2026년 1시간", column, "한 달 40시간이면"]}
      rows={GRADES.map((name) => [name, won(before(name)), won(after(name)), `+${won((after(name) - before(name)) * 40)}`])}
    />
  );
  const rest = (
    <>
      순경과 소방사는 기준이 되는 호봉까지 바뀌어 <PayLink href="/police-pay-2027">경찰</PayLink>과{" "}
      <PayLink href="/firefighter-pay-2027">소방</PayLink> 쪽에 따로 적었습니다.
    </>
  );
  const last = "맨 오른쪽은 한 달에 40시간 일했을 때 2026년보다 늘어나는 세전 금액(원)입니다. ";
  if (ALLOWANCE_2027_CONFIRMED) {
    return (
      <PaySection id="overtime" className={box} title={`시간외근무 단가, 5~7급은 ${risePctInt(b7, a7)}%쯤 올랐다`}>
        <p>
          {`시간외 단가는 급수마다 10호봉 봉급에 정해진 비율을 곱해 계산하므로 봉급이 오르면 함께 오릅니다. 5~7급은 그 비율도 55%에서 60%로 올라, 7급은 1시간 ${won(b7)}원에서 ${won(a7)}원으로 ${risePctInt(b7, a7)}%쯤 올랐습니다. 8·9급은 원래 60%라 봉급 인상분만큼 올랐습니다.`}
        </p>
        {table("2027년 1시간")}
        <p>
          {`2027년 단가는 공포된 봉급표와 개정된 수당규정 제15조로 계산했습니다(10호봉 봉급 × 60% ÷ 209시간 × 1.5). ${last}`}
          {rest}
        </p>
      </PaySection>
    );
  }
  return (
    <PaySection id="overtime" className={box} title={`시간외근무 단가, 5~7급은 ${risePctInt(b7, a7)}%쯤 오른다 (개정안)`}>
      <p>
        시간외 단가는 급수마다 10호봉 봉급에 정해진 비율을 곱해 계산하므로 봉급이 오르면 함께 오릅니다. 5~7급은 그 비율도 55%에서 60%로 올리는{" "}
        <PayLink href={ALLOWANCE_DRAFT_NOTICE_URL}>개정안</PayLink>
        {`이 2026년 12월 22일 예고됐습니다. 그대로 공포되면 7급은 1시간 ${won(b7)}원에서 약 ${won(a7)}원으로 ${risePctInt(b7, a7)}%쯤 오릅니다. 8·9급은 이미 60%라 봉급 인상분만큼만 오릅니다.`}
      </p>
      {table(CONFIRMED ? "2027년 개정안대로면" : "2027년 1시간(예상)")}
      <p>
        2026년 단가는 인사혁신처 <PayLink href={GUIDELINE_URL}>공무원보수 등의 업무지침</PayLink>
        {` 별표 2의 금액이고, 2027년은 ${CONFIRMED ? "공포된 10호봉 봉급" : "10호봉 예상 봉급"} × 60% ÷ 209시간 × 1.5로 계산했습니다. ${last}`}
        {rest}
      </p>
    </PaySection>
  );
}

/** 9급 1호봉 한 달 보수의 내역 — '월 300만원'은 봉급도 실수령액도 아니다 */
function EntryPay() {
  const [now, before] = [GENERAL_ENTRY, GENERAL_ENTRY_2026];
  const lines = (r: typeof now) => {
    const item = (key: string) => won(r.items.find((x) => x.key === key)!.amount);
    return [won(r.pay), item("position"), item("meal"), item("jeonggeunAddon"), won(r.overtime), won(bonusPerMonth(r)), won(monthlyAverage(r)), won(r.net)];
  };
  const names = ["봉급", "직급보조비", "정액급식비", "정근수당 가산금", "시간외근무 10시간", "명절휴가비·정근수당의 한 달치", "합계(세전)", "명절·정근수당이 없는 달의 세후"];
  const table = (columns: ReadonlyArray<readonly [string, typeof now]>) => {
    const cells = columns.map(([, r]) => lines(r));
    return (
      <PayTable label="9급 1호봉 한 달 보수의 내역(원)" head={["한 달치(원)", ...columns.map(([name]) => name)]} rows={names.map((name, i) => [name, ...cells.map((c) => c[i])])} />
    );
  };

  if (CONFIRMED) {
    const yearly = PAY_APPROVAL_2027
      ? `인사혁신처가 밝힌 2027년 9급 1호봉 보수는 연 ${won(PAY_APPROVAL_2027.entryYearly)}만원(월평균 ${won(PAY_APPROVAL_2027.entryMonthly)}만원)입니다.`
      : `2027년 9급 1호봉 보수는 연 ${manInt(now.annual.annualGross)}만원(월평균 ${manInt(monthlyAverage(now))}만원)입니다.`;
    return (
      <PaySection id="three-million" className={box} title={`9급 1호봉 한 달 보수 ${manInt(monthlyAverage(now))}만원에 들어 있는 돈`}>
        <p>{`${yearly} 봉급도 아니고 통장에 들어오는 돈도 아닙니다. 봉급과 누구나 받는 수당, 설·추석과 1월·7월에 나오는 돈을 열두 달로 나눈 몫까지 더한 세전 금액입니다.`}</p>
        {table([["2026년", before], ["2027년", now]])}
        <p>{`봉급이 ${risePct(before.pay, now.pay)}% 올라 세전 합계는 한 달 ${manInt(monthlyAverage(now))}만원이 됐고, 평달에 통장으로 들어오는 돈은 약 ${won(now.net)}원입니다.`}</p>
      </PaySection>
    );
  }

  // 목표 금액에서 거꾸로 — 봉급이 5.9% 오르면 월 300만원이 된다(발표된 인상률이 아니다). 의결일부터는 발표된 1호봉 인상률로 셈한다
  const approved = PAY_APPROVAL_2027;
  const target = payCase({ name: "9급", hobong: 1, years: 0, hours: 10 }, { pay: Math.round((before.pay * (1 + (approved?.entryRate ?? 0.059))) / 100) * 100 });
  return (
    <PaySection id="three-million" className={box} title="9급 1호봉 '월 300만원'에 들어 있는 돈">
      <p>
        {`정부는 2026년 9월 1일, 2027년 9급 1호봉 보수를 수당까지 더해 월 300만원 수준으로 맞추겠다고 밝혔습니다. 봉급도 아니고 통장에 들어오는 돈도 아닙니다. 인사혁신처가 발표한 2026년 보수 연 ${manInt(before.annual.annualGross)}만원(월평균 ${manInt(monthlyAverage(before))}만원)을 나눠 보면 아래 여섯 가지이고, 2027년도 같은 방법으로 계산했습니다.`}
      </p>
      {table([["2026년", before], ["2027년 3.9% 인상", now], [approved ? `2027년 ${ratePct(approved.entryRate)}% 인상` : "2027년 목표에 맞춘 계산", target]])}
      {approved ? (
        <p>
          {`인사혁신처는 ${approved.date} 2027년 9급 1호봉 보수를 연 ${won(approved.entryYearly)}만원(월평균 ${won(approved.entryMonthly)}만원)으로 밝혔습니다. 7~9급 1호봉 봉급은 ${ratePct(approved.entryRate)}% 오르므로 9급 1호봉은 약 ${won(target.pay)}원이 됩니다. 끝자리까지 확정된 금액은 공포된 봉급표로 확인하세요.`}
        </p>
      ) : (
        <p>
          {`봉급이 3.9%만 오르면 약 ${manInt(monthlyAverage(now))}만원이고, 5.9% 올라 ${won(target.pay)}원이 되면 ${manInt(monthlyAverage(target))}만원이 됩니다. 5.9%는 국방부가 하사·중사와 소위·중위 기본급에 적용하겠다고 밝힌 숫자와 같습니다. 9급의 인상률로 발표된 값은 아니고, 목표 금액에서 거꾸로 계산한 값입니다. 실제 봉급은 공포된 봉급표로 확인하세요.`}
        </p>
      )}
    </PaySection>
  );
}

function AppliesFromJanuary() {
  return (
    <PaySection id="since" className={box} title="1월 월급부터 새 봉급표가 적용되나">
      <p>
        {CONFIRMED ? (
          "개정된 공무원보수규정은 2027년 1월 1일 이후 지급하는 보수부터 적용됩니다."
        ) : (
          <>
            예고된 <PayLink href={PAY_DRAFT_NOTICE_URL}>공무원보수규정 개정안</PayLink>의 부칙은 공포한 날부터 시행하되 2027년 1월 1일 이후 지급하는
            보수부터 적용한다고 적었습니다.
          </>
        )}{" "}
        봉급표 공포가 1월 1일보다 며칠 늦어도 1월 월급은 새 표로 계산한다는 뜻입니다. 2022년부터 2026년까지 봉급표는 모두 1월 2일부터 6일 사이에
        공포됐고, 2026년 봉급표는 2026년 1월 2일이었습니다. 1월에 나오는 정근수당도 1월 1일의 봉급표 금액이 바탕입니다.
      </p>
    </PaySection>
  );
}

function StartStep() {
  return (
    <PaySection id="start-step" className={box} title="처음 임용되면 몇 호봉에서 시작하나">
      <p>
        경력이 없으면 1호봉입니다. 군 복무를 마쳤다면 복무한 햇수에 1을 더합니다. 18개월을 복무했으면 2호봉, 2년을 채웠으면 3호봉이고, 18개월 가운데 남은
        6개월은 다음 승급 기간에 더해 줍니다(공무원보수규정 제8조·별표 15). 군 복무 기간은 정근수당을 정하는 근무연수에도 들어갑니다. 1월에 붙는 정근수당과
        기관별 월급날은 <PayLink href="/calc/civil-servant-net-pay">실수령액 계산기</PayLink> 쪽에 정리했습니다.
      </p>
    </PaySection>
  );
}

export default function CivilPaySections() {
  return (
    <>
      <NetTable />
      {PAY_FULL_2027 && <RaiseTable commonRate={PAY_FULL_2027.commonRate} />}
      <OvertimeTable />
      <EntryPay />
      <AppliesFromJanuary />
      <StartStep />
    </>
  );
}
