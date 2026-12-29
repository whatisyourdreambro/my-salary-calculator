// 공무원 1월·2월 입금액, 기관별 월급날, 정근수당과 명절휴가비 — /calc/civil-servant-net-pay 의 마지막 광고 아래 글(CalcArticle, 2026-12-26).
// 금액 표는 봉급표에서 렌더할 때 셈한다(src/lib/publicPay2027.ts). 2027 봉급표가 공포되어 PAY_FULL_2027 에 들어오면 '예상' 글과 금액이
// 저절로 확정으로 바뀐다. 월급날 표는 공무원보수규정 별표 30 과 2027년 달력으로 적은 글이다.
// 사실: 보수규정 제20조·별표 30, 수당규정 제7조·별표 2·제18조의3, 인사혁신처 공무원보수 등의 업무지침(예규 제226호).
import type { ReactNode } from "react";
import Link from "@/components/AppLink";
import { CellBar, DENSE_CELLS, cellName, cellShares, glue } from "@/components/PayArticle";
import { PAY_2027_DATE, payCase, won, type PublicPayCase } from "@/lib/publicPay2027";
import ArticleBody from "./ArticleBody";

const CONFIRMED = PAY_2027_DATE !== null;
const expected = CONFIRMED ? "" : " (예상)";

const P = ({ children }: { children: ReactNode }) => <p>{glue(children)}</p>;
const Item = ({ children }: { children: ReactNode }) => <li>{glue(children)}</li>;

type TableProps = { label: string; head: readonly string[]; rows: readonly (readonly string[])[]; dense?: boolean };

function Table({ label, head, rows, dense = false }: TableProps) {
  const shares = cellShares(rows);
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${label} (가로 스크롤)`}>
      <table data-ms-bars={shares ? "" : undefined} className={`ms-tight-table w-full break-keep text-sm tabular-nums ${dense ? DENSE_CELLS : ""}`}>
        <thead>
          <tr>
            {head.map((name) => (
              <th key={name} scope="col">
                {cellName(name)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={head[c]}>
                  {shares && c > 0 && <CellBar share={shares[r][c - 1]} />}
                  {cellName(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** [표의 이름, 조건] — 일반직은 시간외 정액분 10시간, 순경은 위험근무수당을 넣는다 */
const DEPOSITS: ReadonlyArray<readonly [string, PublicPayCase]> = [
  ["9급 1호봉, 1년 미만", { name: "9급", hobong: 1, years: 0, hours: 10 }],
  ["9급 3호봉, 2년", { name: "9급", hobong: 3, years: 2, hours: 10 }],
  ["8급 6호봉, 6년", { name: "8급", hobong: 6, years: 6, hours: 10 }],
  ["7급 10호봉, 10년", { name: "7급", hobong: 10, years: 10, hours: 10 }],
  ["교사 9호봉 담임, 1년 미만", { name: "교사", hobong: 9, years: 0, homeroom: true }],
  ["순경 3호봉 파출소, 2년", { name: "순경", hobong: 3, years: 2, field: true }],
];
const STEP3 = DEPOSITS[1][1];

/** [근무연수 글, 표의 호봉, 근무연수] */
const DILIGENCE: ReadonlyArray<readonly [string, number, number]> = [
  ["1년", 2, 1],
  ["2년 이상 5년 미만", 3, 2],
  ["5년", 6, 5],
  ["6년", 7, 6],
  ["7년", 8, 7],
  ["8년", 9, 8],
  ["9년", 10, 9],
  ["10년 이상", 11, 10],
];

const net = (c: PublicPayCase, month: "regular" | "january" | "february") => won(payCase(c, { month }).net);

export default function Article() {
  const diligence = (grade: string, hobong: number, years: number) => payCase({ name: grade, hobong, years });
  const step3 = diligence("9급", 3, 2);
  // 정근수당에서 세금만 떼고 남는 돈 — 시간외수당이 없는 달끼리 견준다
  const kept = payCase({ name: "9급", hobong: 3, years: 2 }, { month: "january" }).net - step3.net;
  return (
    <ArticleBody>
      <h2 id="jan-feb-deposit">{`1월과 2월에 실제로 들어오는 돈${CONFIRMED ? "" : " (2027년 예상 봉급)"}`}</h2>
      <P>
        {`1월에는 정근수당이, 설이 있는 2월에는 명절휴가비가 월급에 더해집니다. 9급 3호봉(근무 2년)이면 평달 세후 약 ${net(STEP3, "regular")}원이 1월에는 약 ${net(STEP3, "january")}원, 2월에는 약 ${net(STEP3, "february")}원이 됩니다.`}
      </P>
      <Table
        label="1월과 2월에 들어오는 세후 금액"
        head={["급수·호봉, 근무연수", "평달 세후", "1월 세후|(정근수당)", "2월 세후|(명절휴가비)"]}
        rows={DEPOSITS.map(([name, c]) => [name, net(c, "regular"), net(c, "january"), net(c, "february")])}
      />
      <P>
        {`단위는 원이고 본인 1명 기준입니다. ${
          CONFIRMED ? "공포된 2027년 봉급표와 2027년 보험료율로 계산했습니다." : "2026년 봉급에 예산 인상률 3.9%를 넣은 예상 봉급과 2027년 보험료율로 계산했습니다."
        } 평달과 2월 칸의 일반직에는 시간외 10시간 몫이, 순경에는 위험근무수당이 들어 있습니다. 1월 칸에는 시간외수당을 넣지 않았습니다. 초과근무수당은 일한 다음 달에 나오는데 12월분만은 12월 31일까지 지급하게 되어 있어, 1월 월급에는 없을 수 있기 때문입니다. 명절휴가비가 1월에 나오는 기관이라면 두 돈이 한 달에 겹칩니다. '1년 미만'은 2026년 7월 1일까지 임용돼 하반기 여섯 달을 다 일한 사람입니다.`}
      </P>

      <h2 id="paydays">기관별 공무원 월급날, 2027년 1~3월</h2>
      <P>
        월급날은{" "}
        <a href="https://www.law.go.kr/법령/공무원보수규정" target="_blank" rel="noopener noreferrer">
          공무원보수규정
        </a>{" "}
        별표 30에 기관별로 정해져 있고, 토요일이나 공휴일이면 그 전날 나옵니다.
      </P>
      <Table
        label="기관별 공무원 월급날"
        head={["월급날", "기관", "1월", "2월", "3월"]}
        rows={[
          ["10일", "국방부와 소속 기관|(군인·군무원)", "8일(금)", "10일(수)", "10일(수)"],
          ["17일", "교육부·|국가교육|위원회와 소속 기관, 학교와 교육청", "15일(금)", "17일(수)", "17일(수)"],
          ["20일", "대법원, 중앙선거|관리위원회, 행정안전부, 인사혁신처, 법무부, 개인정보|보호위원회, 서울특별시와 소속 기관", "20일(수)", "19일(금)", "19일(금)"],
          ["25일", "그 밖의 기관과 소속 기관", "25일(월)", "25일(목)", "25일(목)"],
        ]}
      />
      <P>
        시·도와 시·군·구의 지방공무원은 20일, 교육감이 임용한 공무원은 17일입니다(지방공무원 보수규정 제19조). 특별한 사정이 있으면 소속 장관이나
        지방자치단체장이 다른 날로 정할 수 있습니다. 경찰청과 소방청은 별표에 이름이 따로 없으니 소속 관서의 안내로 확인하세요.
      </P>

      <h2 id="jeonggeun-table">{`2027년 1월 정근수당 금액표${expected}`}</h2>
      <P>
        1월 정근수당은 1월 1일의 봉급에 근무연수별 비율을 곱한 금액입니다. 2년 미만은 10%, 10년 이상은 50%입니다. 1월 1일에 재직하면서 2026년 7~12월에 한 달
        이상 봉급을 받은 사람이 대상입니다.
      </P>
      <Table
        dense
        label="근무연수와 급수별 1월 정근수당"
        head={["근무연수|(표의 호봉)", "비율", "9급", "8급", "7급", "6급"]}
        rows={DILIGENCE.map(([name, hobong, years]) => [
          `${name}|(${hobong}호봉)`,
          `${diligence("9급", hobong, years).jeonggeunPct}%`,
          ...["9급", "8급", "7급", "6급"].map((grade) => won(diligence(grade, hobong, years).annual.jeonggeunEach)),
        ])}
      />
      <P>
        {`세전 금액(원)이고 ${CONFIRMED ? "공포된 2027년 봉급표로" : "예상 봉급으로"} 계산했습니다. 호봉은 근무연수보다 하나 많게 놓았습니다. 내 호봉이 표와 다르면 내 봉급에 비율을 곱하면 됩니다. 교사와 경찰·소방도 비율은 같습니다.`}
      </P>

      <h2 id="jeonggeun-cases">중간에 임용됐거나 휴직했다면</h2>
      <ul>
        <Item>
          <strong>2026년 하반기에 임용</strong>: 일한 달만큼 6분의 1씩 받습니다. 10월 1일에 임용됐다면 석 달이라 절반입니다. 12월 2일 이후에 임용됐다면 1월
          정근수당은 없습니다.
        </Item>
        <Item>
          <strong>육아휴직</strong>: 1월 1일에 휴직 중이면 나오지 않습니다. 2026년 12월 1일까지 복직해 한 달 치 봉급을 받았다면 나오고, 휴직한 첫 1년은 일한
          기간으로 보므로 줄어들지 않습니다. 부모가 각각 석 달 이상 육아휴직을 했거나, 한부모이거나, 자녀에게 장애가 있으면 첫 1년 6개월까지, 셋째 자녀부터는
          휴직 기간 전부를 그렇게 봅니다. 그보다 길게 쉬는 기간은 한 달에 6분의 1씩 빠집니다.
        </Item>
        <Item>
          <strong>질병휴직·가족돌봄휴직</strong>: 쉬는 달마다 6분의 1씩 줄어듭니다. 공무상 질병이나 부상으로 쉬는 기간은 일한 기간으로 봅니다. 봉급이 나오지 않는
          가족돌봄휴직은 1월 1일에 휴직 중이면 나오지 않습니다.
        </Item>
        <Item>
          <strong>징계</strong>: 2026년 7~12월에 징계처분을 받았다면 1월 정근수당은 나오지 않습니다.
        </Item>
        <Item>
          <strong>군 복무</strong>: 근무연수에 들어갑니다. 18개월 복무하고 임용된 지 1년이 됐다면 근무연수가 2년 6개월이라 10%가 아니라 20%입니다.
        </Item>
        <Item>
          <strong>승진</strong>: 정근수당은 1월 1일, 명절휴가비는 설날의 급수와 호봉으로 계산합니다.
        </Item>
      </ul>

      <h2 id="holiday-table">{`2027년 설 명절휴가비 금액표${expected}`}</h2>
      <P>
        설 명절휴가비는 월 봉급의 60%이고, 근무연수와 상관없이 설날(2027년 2월 7일)에 재직하면 받습니다. 설날 전에 임용됐으면 전액이 나오고, 설날 전에 그만두면
        없습니다(같은 달의 정년·명예퇴직은 예외). 설날에 육아휴직 같은 휴직 중이거나 정직·직위해제 중이면 나오지 않고, 출산휴가 중이면 나옵니다(공무상 질병휴직은
        받습니다). 날짜는 월급날, 아니면 설 앞뒤 15일(1월 23일~2월 22일) 안에서 기관장이 정합니다.
      </P>
      <Table
        dense
        label="급수와 호봉별 설 명절휴가비"
        head={["호봉", "9급", "8급", "7급", "6급", "5급"]}
        rows={[1, 3, 5, 10, 15, 20].map((hobong) => [
          `${hobong}호봉`,
          ...["9급", "8급", "7급", "6급", "5급"].map((grade) => won(payCase({ name: grade, hobong, years: 0 }).annual.holidayBonusEach)),
        ])}
      />
      <P>
        세전 금액(원)입니다. {CONFIRMED ? "공포된 2027년 봉급의 60%입니다." : "예상 봉급의 60%입니다."} 연봉제 공무원은 연봉에 이미 들어 있어 따로 나오지
        않습니다. 군인 금액은 <Link href="/military-pay-2026">군인 월급</Link> 쪽에 있습니다.
      </P>

      <h2 id="tax">정근수당에서 세금은 얼마나 떼나</h2>
      <P>
        {`연금 기여금과 건강보험료는 달마다 같은 금액이라 1월에도 그대로이고, 소득세만 더 뺍니다. 그달 급여와 정근수당을 더한 금액에 근로소득 간이세액표를 한 번 적용하는 방법으로 계산했습니다(소득세법 제136조). 9급 3호봉은 정근수당 ${won(step3.annual.jeonggeunEach)}원 가운데 약 ${won(kept)}원이 통장에 남습니다(시간외수당이 없는 달로 계산). 2월에는 연말정산 결과가 함께 들어와 실제 금액이 표보다 많거나 적을 수 있습니다. 성과상여금은 기관마다 평가를 마친 뒤 주는 돈이라 날짜가 정해져 있지 않습니다.`}
      </P>
    </ArticleBody>
  );
}
