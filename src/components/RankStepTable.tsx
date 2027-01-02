// 호봉마다 봉급·월 세전·월 세후·한 해 세전 — 계급별 월급 쪽과 /job/civil-servant-9·7·5 맨 아래가 함께 쓴다(서버 컴포넌트).
// 열다섯 줄만 먼저 보이고 나머지는 닫힌 상자 안에 HTML 로 남긴다. 두 표의 칸이 어긋나지 않게 너비를 고정한다.
// 360px 휴대폰에서 옆으로 밀지 않고 들어가도록 봉급만 원 단위로 쓰고 나머지는 만원 단위다. 그보다 좁으면 글자와 여백을 한 번 더 줄인다
// (320px 에서 앞뒤 숫자가 붙거나 겹쳤다 — 2027-01-02, 28개 표 모두 숫자 사이가 4px 이상인 것을 재서 정한 너비다).
import { isAnnualGrade } from "@/lib/annualGradePay";
import { MILITARY_MEAL } from "@/lib/militaryNetPay";
import { MILITARY_RANKS, type MilitaryRank } from "@/lib/militaryPayFull";
import { lastStep, overtimeHour, serviceFrom, stepPay, stepRows, yearOfRank, type RankFamily, type StepPay, type SteppedRank } from "@/lib/rankPay";

const won = (n: number) => n.toLocaleString("ko-KR");
/** 만원, 소수 첫째 자리 */
const man = (n: number) => (n / 10_000).toFixed(1);
/** 만원, 정수 */
const manInt = (n: number) => won(Math.round(n / 10_000));
const FIRST_ROWS = 15;
const note = "mt-3 break-keep text-sm leading-7 text-muted-foreground";

interface Column {
  head: string;
  /** 칸 너비(%) */
  width: number;
  cell: (row: StepPay) => string;
}

const isMilitary = (name: SteppedRank): name is MilitaryRank => (MILITARY_RANKS as readonly string[]).includes(name);

function columnsOf(name: SteppedRank): Column[] {
  if (isAnnualGrade(name)) {
    return [
      { head: "호봉", width: 13, cell: (r) => String(r.step) },
      { head: "봉급표(원)", width: 26, cell: (r) => won(r.pay) },
      { head: "연봉", width: 21, cell: (r) => manInt(r.salary!) },
      { head: "월 세전", width: 20, cell: (r) => man(r.gross) },
      { head: "월 세후", width: 20, cell: (r) => man(r.net) },
    ];
  }
  if (isMilitary(name)) {
    return [
      { head: "호봉", width: 10.5, cell: (r) => String(r.step) },
      { head: "복무", width: 15, cell: (r) => (r.step === 1 ? `~${serviceFrom(name, 2)}년` : `${serviceFrom(name, r.step)}년~`) },
      { head: "봉급(원)", width: 26, cell: (r) => won(r.pay) },
      { head: "월 세전", width: 15.5, cell: (r) => man(r.gross) },
      { head: "월 세후", width: 16, cell: (r) => man(r.net) },
      { head: "한 해 세전", width: 17, cell: (r) => manInt(r.annual) },
    ];
  }
  if (name === "교감" || name === "교장") {
    return [
      { head: "호봉", width: 13, cell: (r) => String(r.step) },
      { head: "봉급(원)", width: 26, cell: (r) => won(r.pay) },
      { head: "교감 세후", width: 20, cell: (r) => man(stepPay("교감", r.step).net) },
      { head: "교장 세후", width: 20, cell: (r) => man(stepPay("교장", r.step).net) },
      { head: "교장 한 해", width: 21, cell: (r) => manInt(stepPay("교장", r.step).annual) },
    ];
  }
  return [
    { head: "호봉", width: 13, cell: (r) => String(r.step) },
    { head: "봉급(원)", width: 27, cell: (r) => won(r.pay) },
    { head: "월 세전", width: 19, cell: (r) => man(r.gross) },
    { head: "월 세후", width: 19, cell: (r) => man(r.net) },
    { head: "한 해 세전", width: 22, cell: (r) => manInt(r.annual) },
  ];
}

function Rows({ rows, columns, caption }: { rows: readonly StepPay[]; columns: readonly Column[]; caption: string }) {
  return (
    <table className="ms-tight-table mt-3 w-full table-fixed text-sm tabular-nums [&_:is(td,th)]:!px-1 max-[359px]:[&_:is(td,th)]:!px-0.5 max-[359px]:[&_:is(td,th)]:!text-xs [&_tbody_th]:bg-transparent [&_td]:text-right [&_thead_th:not(:first-child)]:text-right">
      <caption className="sr-only">{caption}</caption>
      <colgroup>
        {columns.map((column) => (
          <col key={column.head} style={{ width: `${column.width}%` }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.head} scope="col" className="align-bottom">
              {column.head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.step}>
            {columns.map((column, i) =>
              i === 0 ? (
                <th key={column.head} scope="row">
                  {column.cell(row)}
                </th>
              ) : (
                <td key={column.head} className={column.head.endsWith("세후") ? "font-bold" : undefined}>
                  {column.cell(row)}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 교장·교감의 기산호봉은 9호봉이라(보수규정 별표 25) 그 아래는 싣지 않는다. 경력이 긴 자리라 높은 호봉 열다섯 줄을 먼저 보인다 */
const SCHOOL_FIRST_STEP = 9;

export default function RankStepTable({ name, label = name }: { name: SteppedRank; label?: string }) {
  const year = yearOfRank(name);
  const columns = columnsOf(name);
  const school = name === "교감" || name === "교장";
  const all = stepRows(name).filter((row) => !school || row.step >= SCHOOL_FIRST_STEP);
  const cut = school ? all.length - FIRST_ROWS : FIRST_ROWS;
  const [first, rest] = school ? [all.slice(cut), all.slice(0, cut)] : [all.slice(0, cut), all.slice(cut)];
  const caption = `${year}년 ${label} 호봉별 봉급과 세후 월급`;
  return (
    <div data-rank-steps={name}>
      <p className="mt-4 text-right text-xs text-muted-foreground">봉급은 원, 나머지 금액은 만원</p>
      <Rows rows={first} columns={columns} caption={caption} />
      {rest.length > 0 && (
        <details className="mt-3 rounded-xl border border-border px-1 py-1 sm:px-3">
          <summary className="min-h-11 cursor-pointer px-2 text-sm font-semibold leading-[2.75rem] text-link sm:px-0">
            {rest[0].step}호봉부터 {rest.at(-1)!.step}호봉까지 보기
          </summary>
          <Rows rows={rest} columns={columns} caption={`${caption} (${rest[0].step}~${rest.at(-1)!.step}호봉)`} />
        </details>
      )}
    </div>
  );
}

/** 주택수당을 받지 않는 군인 계급 */
const SENIOR: readonly SteppedRank[] = ["대령", "준장", "소장"];

/** 표 아래의 가정 한 줄 — 무엇을 넣고 뺐는지 */
export function RankAssumption({ family, ranks }: { family: RankFamily; ranks: readonly SteppedRank[] }) {
  const [name] = ranks;
  const hours = overtimeHour(name) > 0;
  // 군 간부의 급식비는 국방예산이 정하고 2026년에는 공무원 정액급식비보다 적다(militaryNetPay.ts)
  const meal = family === "military" ? `급식비 ${won(MILITARY_MEAL[yearOfRank(name)])}원(부대 밖에 살 때)` : "정액급식비 160,000원";
  // 소위와 중위는 의무복무 3년 이하인 단기복무 장교로 보아 정근수당 가산금이 없다
  const allowances =
    family === "teacher"
      ? "직급보조비, 정액급식비 160,000원, 교직수당, 보전수당, 정근수당 가산금과 교장의 관리업무수당, 교감의 시간외근무 10시간"
      : ["직급보조비", meal, ...(name === "소위" || name === "중위" ? [] : ["정근수당 가산금"]), ...(hours ? ["시간외근무 10시간"] : [])].join(", ");
  const pension = family === "military" ? "군인연금 기여금 7%" : "공무원연금 기여금 9%";
  if (isAnnualGrade(name)) {
    return (
      <p className={note}>
        부양가족 없이 본인 1명으로 셈한 어림값입니다. 연봉은 봉급 열두 달에 정근수당과 그 가산금, 명절휴가비{overtimeHour(name) ? "" : ", 관리업무수당 9%"}를 더해 업무지침의 방법대로
        셈했습니다. 다음 승급까지 남은 달에 맞춰 봉급에 조금 더하는 금액은 사람마다 달라 뺐습니다. 월 세전은 연봉을 12로 나누고 직급보조비, 급식비{hours ? ", 시간외근무 10시간을" : "를"} 더한 금액이고, 세후는 {pension}, 건강보험료와 장기요양보험료, 소득세를 뺐습니다. 성과연봉은
        넣지 않았습니다.
      </p>
    );
  }
  // 셈을 보일 호봉 — 접히지 않고 바로 보이는 줄에서 고른다
  const middle = stepPay(name, family === "teacher" ? 30 : Math.min(FIRST_ROWS, Math.ceil(lastStep(name) / 2)));
  const service =
    family === "military"
      ? " 근무연수는 표의 복무기간으로 셌습니다(1호봉은 그 칸의 마지막 해)."
      : family === "teacher"
        ? ""
        : ` 근무연수는 호봉에서 1을 뺀 값이라, 승진 없이 이 ${family === "general" ? "급수" : "계급"}에서 시작한 사람의 금액입니다.`;
  // 주택수당은 하사부터 중령까지, 관리업무수당은 소령부터(비율은 국방부장관이 정하고 공개돼 있지 않다)
  const left = family !== "military" ? [] : [...(SENIOR.includes(name) ? [] : ["관사에 살지 않으면 받는 주택수당"]), ...(hours ? [] : ["비율이 공개되지 않은 관리업무수당"])];
  return (
    <>
      <p className={note}>
        부양가족 없이 본인 1명으로 셈한 어림값입니다. 세전에는 {allowances}이 들어 있고, 세후는 여기서 {pension}, 건강보험료와 장기요양보험료, 소득세를 뺀 금액입니다. 한 해 세전에는 정근수당과 명절휴가비를
        두 번씩 더하고 성과상여금은 뺐습니다.{service}
        {left.length > 0 && ` ${left.join("과 ")}은 넣지 않았습니다.`}
      </p>
      {/* 만원으로 반올림하면 빼서 맞춰 볼 때 0.1 이 어긋나는 계급이 있어 원 단위로 적는다 */}
      <p data-pay-example="" className="mt-2 break-keep text-xs leading-6 text-muted-foreground">
        {ranks.length > 1 ? `${name} ` : ""}
        {middle.step}호봉의 셈: 세전 {won(middle.gross)}원 − 기여금 {won(middle.contribution)}원 − 건강·장기요양 {won(middle.health)}원 − 세금 {won(middle.tax)}원 ={" "}
        <strong className="text-foreground">세후 {won(middle.net)}원</strong>
      </p>
    </>
  );
}
