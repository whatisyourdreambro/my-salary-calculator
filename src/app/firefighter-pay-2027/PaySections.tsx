// /firefighter-pay-2027 맨 아래 글 — 행정·출동 부서별 세후, 교대근무 초과수당, 1월 월급.
// 모든 광고(사이드바 포함) 아래 페이지 맨 끝에만 둔다. 금액은 봉급표에서 렌더할 때 셈한다(src/lib/publicPay2027.ts).
// 봉급 글은 PAY_FULL_2027, 수당 글은 ALLOWANCE_DECREE_2027 만 보고 바뀐다. 수당규정이 공포되면 '개정안대로면' 칸이 없어진다.
// 경찰 쪽과 같은 별표 10 을 쓰지만 문장과 표의 칸을 다르게 적었다. 옮길 때 섞지 않는다.
import { PayLink, PayList, PaySection, PayTable } from "@/components/PayArticle";
import { ALLOWANCE_DRAFT_NOTICE_URL } from "@/lib/payForecast2027";
import type { OvertimePrices } from "@/lib/civilServantNetPay";
import {
  ALLOWANCE_2027_CONFIRMED,
  HAZARD_2027,
  HAZARD_DRAFT_2027,
  PAY_2027_DATE,
  RULES_DRAFT_2027,
  RULES_IN_FORCE_2027,
  man,
  manInt,
  payCase,
  unitPrices,
  won,
  type PublicPayCase,
} from "@/lib/publicPay2027";

const CONFIRMED = PAY_2027_DATE !== null;
/** 위쪽 본문 칼럼과 같은 너비 — PC 에서 한 줄이 너무 길어지지 않게 */
const box = "mx-auto max-w-3xl lg:mx-0";
const RANKS = ["소방사", "소방교", "소방장", "소방위", "소방경"] as const;
const CASES: ReadonlyArray<PublicPayCase> = [
  { name: "소방사", hobong: 1, years: 0 },
  { name: "소방사", hobong: 3, years: 2 },
  { name: "소방사", hobong: 5, years: 4 },
  { name: "소방교", hobong: 5, years: 6 },
  { name: "소방장", hobong: 10, years: 12 },
  { name: "소방위", hobong: 15, years: 18 },
  { name: "소방경", hobong: 20, years: 24 },
];
const RESCUE_FIRE = RULES_IN_FORCE_2027.rescueFire;

function NetTable() {
  const entry = CASES[0];
  const field = (c: PublicPayCase, more: Partial<PublicPayCase> = {}) => payCase({ ...c, field: true, ...more }).net;
  const drafted = (c: PublicPayCase) => payCase({ ...c, field: true }, { rules: RULES_DRAFT_2027 }).net;
  const head = ["계급·호봉(근무연수)", "행정 부서", "출동 부서", "출동 부서, 시간외 40시간"];
  const rows = CASES.map((c) => [
    `${c.name} ${c.hobong}호봉(${c.years === 0 ? "1년 미만" : `${c.years}년`})`,
    man(payCase(c).net),
    man(field(c)),
    man(field(c, { hours: 40 })),
    ...(ALLOWANCE_2027_CONFIRMED ? [] : [man(drafted(c))]),
  ]);
  const first = `같은 소방사 1호봉이라도 행정 부서면 평달 세후가 약 ${man(payCase(entry).net)}만원, 위험근무수당과 화재진화수당을 받는 출동 부서면 약 ${man(field(entry))}만원입니다.`;
  return (
    <PaySection id="fire-net" className={box} title={`소방사부터 소방경까지, 2027년 세후 월급${CONFIRMED ? "" : " 예상"}`}>
      {ALLOWANCE_2027_CONFIRMED ? (
        <p>{`${first} 2026년의 같은 자리는 약 ${man(payCase({ ...entry, field: true }, { year: 2026 }).net)}만원이었습니다.`}</p>
      ) : (
        <p>
          {`${first} 두 수당을 올리는 `}
          <PayLink href={ALLOWANCE_DRAFT_NOTICE_URL}>개정안</PayLink>
          {`이 그대로 공포되면 출동 부서는 약 ${man(drafted(entry))}만원으로, 다달이 ${won(drafted(entry) - field(entry))}원쯤 더 받게 됩니다.`}
        </p>
      )}
      <PayTable
        label="2027년 소방 계급·호봉별 세후 월급(만원)"
        head={ALLOWANCE_2027_CONFIRMED ? head : [...head, "출동 부서, 개정안대로면"]}
        rows={rows}
      />
      <p>
        {`단위는 만원입니다. ${
          CONFIRMED ? "공포된 봉급에" : "2026년 봉급에 3.9%를 넣고"
        } 직급보조비와 정액급식비, 정근수당 가산금을 더한 뒤 기여금, 건강보험료, 세금을 뺐습니다. ${
          ALLOWANCE_2027_CONFIRMED
            ? `출동 부서 칸에는 위험근무수당 ${manInt(HAZARD_2027)}만원과 화재진화수당 ${manInt(RESCUE_FIRE)}만원이 들어 있습니다.`
            : `출동 부서 칸에는 2026년 수당인 위험근무 ${manInt(HAZARD_2027)}만원과 화재진화 ${manInt(RESCUE_FIRE)}만원이, 맨 오른쪽 칸에는 ${manInt(HAZARD_DRAFT_2027)}만원과 ${manInt(RULES_DRAFT_2027.rescueFire)}만원이 들어 있습니다.`
        } 가족수당과 야간·휴일수당은 빼고 계산했습니다.`}
      </p>
      {ALLOWANCE_2027_CONFIRMED ? (
        <PayList>
          <li>
            출동 가산금은 2026년과 같습니다. 시·도 소방공무원은 불을 끄러 출동한 날마다 4,000원, 구조·구급은 하루 네 번째 출동부터 한 번에 4,000원을 받고, 둘을
            합쳐 하루 4만원까지입니다.
          </li>
          <li>긴급구조통제단 일을 늘 맡는 소방공무원의 수당은 월 8만원 이하 그대로입니다.</li>
        </PayList>
      ) : (
        <PayList>
          <li>
            출동 가산금을 바꾸는 내용은 개정안에 없습니다. 시·도 소방공무원은 2026년 기준으로 불을 끄러 출동한 날마다 4,000원, 구조·구급은 하루 네 번째 출동부터
            한 번에 4,000원을 받고, 둘을 합쳐 하루 4만원까지입니다.
          </li>
          <li>긴급구조통제단 일을 늘 맡는 소방공무원의 수당은 월 8만원 이하 그대로이고, 12만원으로 오르는 대상이 아닙니다.</li>
        </PayList>
      )}
    </PaySection>
  );
}

function ShiftTable() {
  const month = (p: OvertimePrices) => p.hour * 40 + p.night * 40 + p.holiday * 2;
  const before = (name: string) => unitPrices(name, 2026);
  const after = (name: string) => unitPrices(name, 2027, RULES_DRAFT_2027);
  const [b, a] = [before("소방사"), after("소방사")];
  const column = ALLOWANCE_2027_CONFIRMED ? "2027년 한\u00a0달" : CONFIRMED ? "2027년 개정안" : "2027년 개정안(예상)";
  return (
    <PaySection id="fire-shift" className={box} title="교대근무 한 달이면 초과근무수당이 얼마나 붙나">
      <p>
        {`한 달에 시간외 40시간, 야간 40시간, 휴일 이틀을 일했다고 놓으면 소방사는 ${
          ALLOWANCE_2027_CONFIRMED
            ? `세전 ${won(month(a))}원입니다. 2026년 단가로는 ${won(month(b))}원이었습니다.`
            : `2026년 단가로 세전 ${won(month(b))}원입니다. ${CONFIRMED ? "공포된 봉급에 개정안을 넣으면" : "개정안과 3.9% 인상을 넣으면"} 약 ${won(month(a))}원이 됩니다.`
        }`}
      </p>
      <PayTable
        dense
        label="소방 계급별 초과근무수당 단가와 교대근무 한 달 금액(원)"
        head={["계급", "2026년 단가(시간외 1시간 / 야간 1시간 / 휴일\u00a0하루)", "2026년 한\u00a0달", column, "차이"]}
        rows={RANKS.map((name) => {
          const [p, q] = [before(name), after(name)];
          return [name, `${won(p.hour)} / ${won(p.night)} / ${won(p.holiday)}`, won(month(p)), won(month(q)), `+${won(month(q) - month(p))}`];
        })}
      />
      <p>
        {`단위는 원입니다. ${
          ALLOWANCE_2027_CONFIRMED
            ? `2027년 소방사 단가는 시간외 1시간 ${won(a.hour)}원, 야간 1시간 ${won(a.night)}원, 휴일 하루 ${won(a.holiday)}원입니다. 소방장부터 소방경까지는 단가 비율이 55%에서 60%로 올라 차이가 큽니다.`
            : "소방장부터 소방경까지 차이가 큰 까닭은 봉급뿐 아니라 단가 비율도 55%에서 60%로 오르는 안이기 때문입니다. 소방사는 비율 대신 기준 호봉이 9호봉에서 10호봉으로 오릅니다."
        } 실제 시간은 근무표에 따라 다르고, 시간을 세는 방법은 `}
        <PayLink href="/job/firefighter">소방관 연봉</PayLink>에 적었습니다.
      </p>
    </PaySection>
  );
}

function January() {
  const row = (c: PublicPayCase) => {
    const month = payCase({ ...c, field: true }, { month: "january" });
    return { pct: month.jeonggeunPct, diligence: won(month.annual.jeonggeunEach), january: won(month.net), regular: won(payCase({ ...c, field: true }).net) };
  };
  const [entry, senior] = [row(CASES[1]), row(CASES[4])];
  return (
    <PaySection id="fire-january" className={box} title="소방사 1월 월급, 정근수당이 붙으면">
      <p>
        {`출동 부서의 소방사 3호봉(근무 2년)은 봉급의 ${entry.pct}%인 ${entry.diligence}원을 더 받아 1월 세후가 약 ${entry.january}원입니다. 소방장 10호봉(근무 12년)은 ${senior.pct}%인 ${senior.diligence}원이 붙어 약 ${senior.january}원입니다. 정근수당이 없는 달에는 각각 ${entry.regular}원, ${senior.regular}원입니다.`}
      </p>
      <p>
        {`${CONFIRMED ? "2027년 봉급에" : "2027년 예상 봉급에"} ${
          ALLOWANCE_2027_CONFIRMED
            ? `위험근무수당 ${manInt(HAZARD_2027)}만원과 화재진화수당 ${manInt(RESCUE_FIRE)}만원을`
            : "2026년 위험근무수당과 화재진화수당을"
        } 넣고 초과근무수당을 뺀 금액입니다. 초과근무수당은 다음 달 월급날이나 기관이 정한 날에 나오는데, 12월분만은 그해 12월 31일까지 줍니다. 월급날은 소방청과 시·도 소방본부가 다를 수 있어 소속 기관의 안내를 보는 편이 정확합니다. 근무연수별 정근수당 비율은 `}
        <PayLink href="/calc/civil-servant-net-pay#fire">공무원 월급 계산기 아래 표</PayLink>에 있습니다.
      </p>
    </PaySection>
  );
}

export default function FirePaySections() {
  return (
    <>
      <NetTable />
      <ShiftTable />
      <January />
    </>
  );
}
