// /police-pay-2027 맨 아래 글 — 계급별 세후, 시간외 단가, 수사 부서 수당, 1월 입금액.
// 모든 광고(사이드바 포함) 아래 페이지 맨 끝에만 둔다. 금액은 봉급표에서 렌더할 때 셈한다(src/lib/publicPay2027.ts).
// 봉급 글은 PAY_FULL_2027, 수당 글은 ALLOWANCE_DECREE_2027 만 보고 바뀐다(수당규정이 공포되기 전에는 '개정안'이라고 말한다).
// 소방 쪽과 같은 별표 10 을 쓰지만 문장과 표의 칸을 다르게 적었다. 옮길 때 섞지 않는다.
import { PayLink, PayList, PaySection, PayTable } from "@/components/PayArticle";
import { ALLOWANCE_DRAFT_NOTICE_URL } from "@/lib/payForecast2027";
import {
  ALLOWANCE_2027_CONFIRMED,
  HAZARD_2027,
  PAY_2027_DATE,
  RULES_DRAFT_2027,
  man,
  manInt,
  payCase,
  risePctInt,
  unitPrices,
  won,
  type PublicPayCase,
} from "@/lib/publicPay2027";

const CONFIRMED = PAY_2027_DATE !== null;
/** 위쪽 본문 칼럼과 같은 너비 — PC 에서 한 줄이 너무 길어지지 않게 */
const box = "mx-auto max-w-3xl lg:mx-0";
const RANKS = ["순경", "경장", "경사", "경위", "경감"] as const;
const CASES: ReadonlyArray<PublicPayCase> = [
  { name: "순경", hobong: 1, years: 0 },
  { name: "순경", hobong: 3, years: 2 },
  { name: "순경", hobong: 5, years: 4 },
  { name: "경장", hobong: 5, years: 6 },
  { name: "경사", hobong: 10, years: 12 },
  { name: "경위", hobong: 15, years: 18 },
  { name: "경감", hobong: 20, years: 24 },
];
const before = (name: string) => unitPrices(name, 2026).hour;
const after = (name: string) => unitPrices(name, 2027, RULES_DRAFT_2027).hour;

function NetTable() {
  const entry: PublicPayCase = { ...CASES[0], field: true };
  return (
    <PaySection id="police-net" className={box} title={`2027년 경찰 계급별 세후 월급${CONFIRMED ? "" : " (예상)"}`}>
      <p>
        {`파출소나 수사·교통 외근 부서에서 일하는 순경 1호봉의 평달 세후는 위험근무수당을 더해 약 ${man(payCase(entry).net)}만원입니다. 시간외근무를 40시간 하면 약 ${man(payCase({ ...entry, hours: 40 }).net)}만원이 됩니다. ${
          CONFIRMED ? `${PAY_2027_DATE} 공포된 봉급표로 계산했습니다.` : "2026년 봉급에 1.039를 곱한 예상 금액으로 계산했습니다."
        }`}
      </p>
      <PayTable
        label="2027년 경찰 계급·호봉별 봉급과 세후 월급"
        head={["계급·호봉(근무연수)", "봉급(원)", "내근", "위험근무|수당 포함", "시간외 40시간|까지"]}
        rows={CASES.map((c) => {
          const office = payCase(c);
          return [
            `${c.name} ${c.hobong}호봉(${c.years === 0 ? "1년 미만" : `${c.years}년`})`,
            won(office.pay),
            man(office.net),
            man(payCase({ ...c, field: true }).net),
            man(payCase({ ...c, field: true, hours: 40 }).net),
          ];
        })}
      />
      <p>
        {`봉급 말고는 단위가 만원입니다. 세 칸 모두 직급보조비, 급식비 16만원, 정근수당 가산금을 더하고 공무원연금 기여금 9%, 건강보험료, 소득세를 뺀 본인 1명 기준입니다. ${
          ALLOWANCE_2027_CONFIRMED
            ? `위험근무수당은 월 ${manInt(HAZARD_2027)}만원, 시간외 단가는 2027년 기준으로 계산했습니다.`
            : `위험근무수당은 2026년 금액인 월 ${manInt(HAZARD_2027)}만원, 시간외 단가는 2026년과 같은 비율로 계산했습니다.`
        }`}
      </p>
      <PayList>
        <li>
          교대근무가 아닌 내근이라면 한 달에 15일 이상 출근할 때 시간외 10시간 몫이 따로 나옵니다. 순경은{" "}
          {ALLOWANCE_2027_CONFIRMED ? `2027년 단가로 세전 ${won(after("순경") * 10)}원입니다.` : `2026년 단가로 세전 ${won(before("순경") * 10)}원입니다.`}
        </li>
        <li>
          초과근무가 많은 직종이라 명세서의 연금 기여금은 이 계산보다 클 수 있습니다. 같은 계급의 평균 초과근무수당과 성과상여금이 기여금 기준에 들어가기
          때문입니다.
        </li>
        <li>
          112 신고 출동수당과 야간·휴일근무수당은 사람마다 달라 뺐습니다. 부서별 수당은 <PayLink href="/job/police-officer">경찰관 연봉</PayLink>에 정리했습니다.
        </li>
      </PayList>
    </PaySection>
  );
}

function OvertimeTable() {
  const column = ALLOWANCE_2027_CONFIRMED ? "2027년" : CONFIRMED ? "2027년 개정안" : "2027년 개정안(예상)";
  return (
    <PaySection id="police-overtime" className={box} title="순경 시간외근무 1시간은 얼마인가">
      {ALLOWANCE_2027_CONFIRMED ? (
        <p>
          {`2027년 순경의 단가는 1시간 ${won(after("순경"))}원으로 2026년 ${won(before("순경"))}원보다 ${risePctInt(before("순경"), after("순경"))}% 올랐습니다. 봉급이 오른 데다 단가를 정하는 기준 호봉이 9호봉에서 10호봉으로 높아졌기 때문입니다. 경사·경위·경감은 봉급에 곱하는 비율이 55%에서 60%로 올라 더 많이 올랐습니다. 단위는 원입니다.`}
        </p>
      ) : (
        <p>
          {`2026년 순경의 단가는 1시간 ${won(before("순경"))}원입니다. 2026년 12월 22일 예고된 `}
          <PayLink href={ALLOWANCE_DRAFT_NOTICE_URL}>수당규정 개정안</PayLink>
          {`은 순경 단가를 정하는 기준 호봉을 9호봉에서 10호봉으로 높이고, 경사·경위·경감은 봉급에 곱하는 비율을 55%에서 60%로 높입니다. 그대로 공포되면 순경은 약 ${won(after("순경"))}원, 경사는 약 ${won(after("경사"))}원이 됩니다. 단위는 원입니다.`}
        </p>
      )}
      <PayTable
        label="경찰 계급별 시간외근무 1시간 단가(원)"
        head={["계급", "2026년", column, "한 달 40시간이면"]}
        rows={RANKS.map((name) => [name, won(before(name)), won(after(name)), `+${won((after(name) - before(name)) * 40)}`])}
      />
    </PaySection>
  );
}

function Investigation() {
  return ALLOWANCE_2027_CONFIRMED ? (
    <PaySection id="police-investigation" className={box} title="2027년부터 넓어진 수사 부서 수당">
      <p>
        범죄수사수당은 2026년까지 고소·고발 전담이 월 4만원 이하, 과학수사가 월 6만원 이하였습니다. 2027년 1월 1일 이후 지급분부터는 수사 부서에서 수사와 감정,
        범죄 정보 수집을 직접 하는 경찰이면 월 6만원 이하를 받고, 책임수사관 자격을 갖고 다른 수사관을 지휘·지도하면 월 5만원이 더 붙습니다. 112 긴급 신고
        출동수당은 한 건 4,000원, 하루 4만원까지로 2026년과 같습니다.
      </p>
    </PaySection>
  ) : (
    <PaySection id="police-investigation" className={box} title="수사 부서 수당이 넓어진다 (개정안)">
      <p>
        범죄수사수당은 2026년 기준으로 고소·고발 사건을 전담하면 월 4만원 이하, 과학수사는 월 6만원 이하입니다. 개정안은 수사 부서에서 수사와 감정, 범죄 정보 수집을
        직접 하는 경찰 모두에게 월 6만원 이하를 주는 내용입니다. 책임수사관 자격을 갖고 다른 수사관을 지휘·지도하면 월 5만원이 더 붙습니다. 112 긴급 신고
        출동수당의 금액(한 건 4,000원, 하루 4만원까지)을 바꾸는 내용은 없습니다.
      </p>
    </PaySection>
  );
}

function January() {
  const row = (c: PublicPayCase) => {
    const field = { ...c, field: true };
    const month = payCase(field, { month: "january" });
    return { regular: won(payCase(field).net), diligence: won(month.annual.jeonggeunEach), january: won(month.net) };
  };
  const [entry, sergeant] = [row(CASES[1]), row(CASES[4])];
  return (
    <PaySection id="police-january" className={box} title="경찰관의 1월 입금액 보기">
      <p>{`1월 월급에는 정근수당이 붙습니다. 순경 3호봉이면 평달 ${entry.regular}원이 1월에는 약 ${entry.january}원이 됩니다.`}</p>
      <PayTable
        label="파출소에서 일하는 경찰관의 평달과 1월 세후(원)"
        head={["파출소 근무(원)", "평달 세후", "정근수당(세전)", "1월 세후"]}
        rows={[
          ["순경 3호봉, 근무 2년", entry.regular, entry.diligence, entry.january],
          ["경사 10호봉, 근무 12년", sergeant.regular, sergeant.diligence, sergeant.january],
        ]}
      />
      <p>
        {CONFIRMED ? "2027년 봉급" : "2027년 예상 봉급"}과{" "}
        {ALLOWANCE_2027_CONFIRMED ? `위험근무수당 월 ${manInt(HAZARD_2027)}만원으로` : "2026년 위험근무수당으로"} 계산했습니다. 시간외수당은 넣지 않았습니다. 2026년
        12월에 한 초과근무는 12월 31일까지 정산하게 되어 있어 1월 월급에는 없을 수 있습니다. 설 명절휴가비와 기관별 월급날은{" "}
        <PayLink href="/calc/civil-servant-net-pay#police">공무원 실수령액 계산기</PayLink> 쪽에 있습니다.
      </p>
    </PaySection>
  );
}

export default function PolicePaySections() {
  return (
    <>
      <NetTable />
      <OvertimeTable />
      <Investigation />
      <January />
    </>
  );
}
