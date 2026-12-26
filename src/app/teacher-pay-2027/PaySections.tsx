// /teacher-pay-2027 맨 아래 글 — 호봉별 세후, 1월·2월 입금액, 신규 교사 첫 월급, 기간제 교사.
// 모든 광고(사이드바 포함) 아래 페이지 맨 끝에만 둔다. 금액은 봉급표에서 렌더할 때 셈한다(src/lib/publicPay2027.ts).
// 공포 전후 글은 PAY_FULL_2027, 시간외 단가 문장은 ALLOWANCE_DECREE_2027 만 보고 바뀐다.
// 기간제 교사 사실은 교육부예규 제69호와 경기도교육청 계약제교원 운영 지침(2024년 1월)에서 확인한 것만 적었다(2026-12-26).
import { PayLink, PayList, PaySection, PayTable } from "@/components/PayArticle";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import {
  ALLOWANCE_2027_CONFIRMED,
  EMPLOYMENT_RATE_YEAR,
  PAY_2027_DATE,
  RULES_DRAFT_2027,
  man,
  manInt,
  payCase,
  unitPrices,
  won,
} from "@/lib/publicPay2027";
import { NEW_TEACHER, NEW_TEACHER_CONTRACT, NEW_TEACHER_PLAIN } from "./newTeacher";

const CONFIRMED = PAY_2027_DATE !== null;
/** 위쪽 본문 칼럼과 같은 너비 — PC 에서 한 줄이 너무 길어지지 않게 */
const box = "mx-auto max-w-3xl lg:mx-0";

/** 9호봉으로 임용돼 해마다 한 호봉씩 올랐다고 놓은 근무연수 */
const yearsOf = (hobong: number) => hobong - 9;
const rowName = (hobong: number) => `${hobong}호봉(${yearsOf(hobong) === 0 ? "1년 미만" : `${yearsOf(hobong)}년`})`;
const teacher = (hobong: number, homeroom = true, month: "regular" | "january" | "february" = "regular") =>
  payCase({ name: "교사", hobong, years: yearsOf(hobong), homeroom }, { month });

function NetTable() {
  const tenHours = (year: 2026 | 2027) => won(unitPrices("교사", year, year === 2027 ? RULES_DRAFT_2027 : undefined, 9).hour * 10);
  return (
    <PaySection id="net-table" className={box} title={`2027년 교사 호봉별 세후 월급${CONFIRMED ? "" : " (예상)"}`}>
      <p>
        {`신규 교사(9호봉)가 담임을 맡으면 평달 세후는 약 ${man(NEW_TEACHER.net)}만원, 담임이 아니면 약 ${man(NEW_TEACHER_PLAIN.net)}만원입니다. ${
          CONFIRMED
            ? `${PAY_2027_DATE} 공포된 봉급표로 계산했습니다.`
            : "2026년 봉급에 3.9%를 똑같이 넣은 예상이라, 저연차 인상이 더해지면 낮은 호봉은 이보다 많을 수 있습니다."
        }`}
      </p>
      <PayTable
        label="2027년 교사 호봉별 봉급과 세후 월급"
        head={["호봉(근무연수)", "봉급(원)", "담임(만원)", "담임 아님(만원)", "담임 한 해 세전(만원)"]}
        rows={[9, 11, 14, 18, 23, 28, 33, 40].map((hobong) => {
          const homeroom = teacher(hobong);
          return [rowName(hobong), won(homeroom.pay), man(homeroom.net), man(teacher(hobong, false).net), manInt(homeroom.annual.annualGross)];
        })}
      />
      <PayList>
        <li>
          봉급에 교직수당 25만원, 정액급식비 16만원, 정근수당 가산금, 담임이면 담임수당 20만원을 더하고 공무원연금 기여금 9%, 건강보험료, 세금을 뺀 평달
          금액입니다. {CONFIRMED ? "보험료는 2027년 요율, 세금은 2026년 간이세액표입니다." : "보험료는 2027년 요율, 수당과 간이세액표는 2026년 것입니다."}
        </li>
        <li>
          근무연수는 9호봉으로 임용돼 해마다 한 호봉씩 올랐다고 놓았습니다. 보직교사 수당, 가족수당, 교원연구비, 시간외수당, 성과상여금은 넣지 않았습니다.
        </li>
        <li>한 해 세전은 열두 달에 정근수당 두 번과 명절휴가비 두 번을 더한 값입니다.</li>
        <li>
          {`학기 중에는 시간외근무 10시간 몫이 다음 달 월급에 더 나옵니다. 19호봉까지 2026년 단가로 세전 ${tenHours(2026)}원입니다. ${
            ALLOWANCE_2027_CONFIRMED
              ? `2027년 단가로는 ${tenHours(2027)}원입니다.`
              : `2026년 12월 22일 예고된 수당규정 개정안대로면 단가 비율이 55%에서 60%로 올라 약 ${tenHours(2027)}원이 됩니다.`
          } 방학이 낀 달은 출근한 날이 15일보다 적은 만큼 줄어듭니다.`}
        </li>
      </PayList>
    </PaySection>
  );
}

function JanuaryFebruary() {
  return (
    <PaySection id="jan-feb" className={box} title="1월 15일과 2월 17일에 들어오는 돈">
      <p>
        교원 월급날은 17일인데 2027년 1월 17일이 일요일이라 1월 15일(금)로 당겨집니다. 이날 정근수당이 함께 나옵니다. 2월 월급날은 17일(수)이고, 설 명절휴가비는
        봉급의 60%로 1월 23일부터 2월 22일 사이에서 학교나 교육청이 정한 날에 나옵니다.
      </p>
      <PayTable
        dense
        label="교사 1월 정근수당과 2월 명절휴가비가 붙은 달의 세후(원)"
        head={["호봉(근무연수)", "정근수당(세전)", "1월 15일 세후", "명절휴가비(세전)", "2월 17일 세후"]}
        rows={[9, 11, 18, 23, 33].map((hobong) => {
          const january = teacher(hobong, true, "january");
          return [rowName(hobong), won(january.annual.jeonggeunEach), won(january.net), won(january.annual.holidayBonusEach), won(teacher(hobong, true, "february").net)];
        })}
      />
      <p>
        담임 기준이고 단위는 원입니다. {CONFIRMED ? "공포된 2027년 봉급으로 계산했습니다." : "2027년 예상 봉급으로 계산했습니다."} 2월 17일 칸은 명절휴가비가
        월급과 같은 날 나온다고 놓은 금액이고, 다른 날에 주는 곳이라면 2월 17일에는 평달 월급이 들어옵니다. 2026년 3월에 발령받은 교사는 7~12월을 모두 일했으므로
        1월 정근수당을 다 받습니다. 1월 1일에 육아휴직 중이면 1월분은 나오지 않습니다. 다른 기관의 월급날과 계산 방법은{" "}
        <PayLink href="/calc/civil-servant-net-pay#teacher">공무원 월급 실수령액 계산기</PayLink> 쪽에 있습니다.
      </p>
    </PaySection>
  );
}

function FirstPay() {
  // 3월 1일 발령이면 상반기 여섯 달 가운데 넉 달치
  const july = Math.floor((NEW_TEACHER.annual.jeonggeunEach * 4) / 6);
  return (
    <PaySection id="first-pay" className={box} title="3월 1일에 발령받으면 첫 월급은 3월 17일">
      <p>
        {`4년제 사범대나 교대를 졸업한 신규 교사는 보통 9호봉에서 시작합니다. 담임이면 봉급 ${won(NEW_TEACHER.pay)}원에 교직수당 25만원, 담임수당 20만원, 급식비 16만원, 정근수당 가산금 3만원을 더해 세전 ${won(NEW_TEACHER.grossMonthly)}원, 세후 약 ${won(NEW_TEACHER.net)}원입니다. 담임이 아니면 세전 ${won(NEW_TEACHER_PLAIN.grossMonthly)}원, 세후 약 ${won(NEW_TEACHER_PLAIN.net)}원입니다.${CONFIRMED ? "" : " 2027년 예상 봉급으로 계산했습니다."}`}
      </p>
      <PayList>
        <li>3월에 한 시간외근무 수당은 4월 월급에 나옵니다. 첫 월급에는 없습니다.</li>
        <li>교원연구비는 따로 나옵니다. 국립학교는 교직 5년 미만 교사가 월 7만5,000원이고, 공립학교 금액은 시·도교육청이 정합니다.</li>
        <li>
          {`첫 정근수당은 7월에 나옵니다. 1~6월 가운데 3월부터 넉 달을 일했으므로 봉급 10%의 6분의 4, 약 ${won(july)}원입니다. 군 복무 기간은 근무연수에 들어가므로 2년을 넘으면 20%로 계산합니다.`}
        </li>
        <li>2027년 설(2월 7일)은 이미 지났으므로 첫 명절휴가비는 9월 15일 추석 무렵에 받습니다.</li>
      </PayList>
    </PaySection>
  );
}

function ContractTeacher() {
  const [regular, contract] = [NEW_TEACHER, NEW_TEACHER_CONTRACT];
  const insurance = won(regular.health + regular.longTermCare);
  const tax = won(regular.incomeTax + regular.localIncomeTax);
  return (
    <PaySection id="contract-teacher" className={box} title="기간제 교사는 같은 호봉이라도 세후가 다르다">
      <p>
        {`기간제 교사의 봉급도 교원 봉급표로 정하므로, 사범대를 갓 졸업했다면 정규 교사와 같은 9호봉입니다. 다만 공무원연금이 아니라 국민연금과 고용보험에 가입합니다. 9호봉 담임이라면 평달 세후가 약 ${won(contract.net)}원으로 정규 교사보다 ${won(contract.net - regular.net)}원쯤 많습니다. 떼는 돈이 적은 대신, 쌓이는 것도 공무원연금이 아니라 국민연금입니다.`}
      </p>
      <PayTable
        label="9호봉 담임 정규 교사와 기간제 교사의 평달 월급(원)"
        head={[`9호봉 담임, ${CONFIRMED ? "2027년" : "2027년 예상"}(원)`, "정규 교사", "기간제 교사"]}
        rows={[
          ["세전", won(regular.grossMonthly), won(regular.grossMonthly)],
          ["연금", `기여금 ${won(regular.contribution)}`, `국민연금 ${won(contract.nationalPension)}`],
          ["건강보험·장기요양", insurance, insurance],
          ["고용보험", "없음", won(contract.employment)],
          ["소득세·지방소득세", tax, tax],
          ["세후", won(regular.net), won(contract.net)],
        ]}
      />
      <p>
        {`연금과 보험료는 두 경우 모두 정근수당과 명절휴가비까지 더한 한 해 보수를 12로 나눈 금액에 매겼습니다. 국민연금은 2027년 본인 부담 5%, 고용보험은 ${EMPLOYMENT_RATE_YEAR}년 요율 ${(INSURANCE_RATES_2027.EMPLOYMENT_INSURANCE * 100).toFixed(1)}%로 계산했습니다.`}
      </p>
      <PayList>
        <li>
          <strong>호봉은 계약 동안 고정</strong>입니다. 계약 중에 1년을 채워도 오르지 않고, 1급 정교사 자격을 새로 따면 경력 합산을 신청한 다음 달 1일에 다시
          계산합니다(교육부예규 제69호).
        </li>
        <li>
          <strong>10년 이상 근무하고 퇴직연금이나 퇴직연금일시금을 받은 사람</strong>, 명예퇴직하거나 정년퇴직한 사람은 14호봉이 상한입니다.
        </li>
        <li>
          <strong>정근수당과 명절휴가비</strong>도 나옵니다. 다만 1월 정근수당은 1월 1일에, 설 명절휴가비는 설날(2월 7일)에 계약이 이어지고 있어야 합니다. 12월에
          끝나는 계약이면 둘 다 받지 못합니다.
        </li>
        <li>
          <strong>퇴직금</strong>은 같은 학교에서 일한 기간을 더해 1년 이상이면 나옵니다. 1년 계약인데 시작일이 3월 1일이 아니라 3월 2일로 적혀 하루가 모자라지
          않은지 계약서를 확인하세요. 금액은 <PayLink href="/tools/finance/severance">퇴직금 계산기</PayLink>로 어림할 수 있습니다.
        </li>
        <li>
          <strong>성과상여금</strong>은 정규 교사와 다른 지침으로 해마다 정합니다. 최소 근무 기간과 금액은 교육청 안내로 확인하세요.
        </li>
      </PayList>
      <p>
        수당 지급과 퇴직금 기준은 경기도교육청의 계약제교원 운영 지침(2024년 1월)을 따라 적었습니다. 시·도마다 다를 수 있으니 근무하는 교육청의 지침을 함께
        보세요.
      </p>
    </PaySection>
  );
}

export default function TeacherPaySections() {
  return (
    <>
      <NetTable />
      <JanuaryFebruary />
      <FirstPay />
      <ContractTeacher />
    </>
  );
}
