// 계급·급수별 월급 쪽의 글(src/data/rankPay/*.ts)이 함께 쓰는 모양과 도구. 서버에서만 쓴다.
//
// 글을 쓰는 규칙
//   - 법령 사실은 2026-12-26 에 시행 중인 조문을 열어 확인했고, 다른 사람이 한 번 더 대조했다. 2027-01-01 에 시행 중인 판도 같은지 다시 봤다. 문장마다 근거(law·table·rule)를 단다
//   - 봉급표가 공포되기 전에는 제목과 첫 화면의 칸만 2027년 예상이고(stepTitle·annualTitle·card), 글과 호봉표의 금액은 공포된 2026년 값이다
//   - 봉급에서 나온 금액은 손으로 적지 않는다. pay·net 으로 셈해 2027년 봉급표가 들어오면 문장도 함께 바뀐다
//   - 수당 금액은 확인한 해를 행마다 적는다(year). 2027년 수당규정이 공포되면 바뀌는 값만 엔진에서 읽는다
//   - '보통 몇 년'은 공식 통계가 없어 쓰지 않는다. 법에 적힌 최저 기간과 근속승진 기간만 쓴다
//   - 숫자만 갈아 끼운 문장을 두 쪽에 쓰지 않는다(y27RankPayPages.test.ts 가 막는다)
import { ANNUAL_LIMITS, type AnnualGrade } from "@/lib/annualGradePay";
import { HEAD_YEAR, headConfirmed, overtimeHour, positionPay, rankConfirmed, stepPay, tablePay, yearOfRank, type PayYear, type SteppedRank } from "@/lib/rankPay";
import { ALLOWANCE_DRAFT_NOTICE_URL, PAY_DRAFT_NOTICE_URL } from "@/lib/payForecast2027";
import { MILITARY_2027_CONFIRMED, MILITARY_MEAL } from "@/lib/militaryNetPay";

export interface Source {
  label: string;
  href: string;
  /** 법령 이름과 조·별표 — 근거 줄에서 이름을 한 번만 적으려고 나눠 둔다 */
  name?: string;
  part?: string;
}
const LAW = "https://www.law.go.kr/";
const compact = (text: string) => text.replace(/\s/g, "");
/** 조문 — law("군인사법", "제26조") */
export const law = (name: string, article: string): Source => ({ label: `${name} ${article}`, href: `${LAW}법령/${compact(name)}/${article}`, name, part: article });
/** 별표 — table("공무원보수규정", "13") */
export const table = (name: string, no: string): Source => ({ label: `${name} 별표 ${no}`, href: `${LAW}법령별표서식/(${compact(name)},별표${no})`, name, part: `별표 ${no}` });
/** 예규·훈령 — rule("공무원보수 등의 업무지침", "제7장") */
export const rule = (name: string, part: string): Source => ({ label: `${name} ${part}`, href: `${LAW}행정규칙/${compact(name)}`, name, part });
export const link = (label: string, href: string): Source => ({ label, href });

export const PAY_NOTICE = link("인사혁신처 공고 제2026-670호(공무원보수규정 개정안)", PAY_DRAFT_NOTICE_URL);
export const ALLOWANCE_NOTICE = link("인사혁신처 공고 제2026-671호(수당규정 개정안)", ALLOWANCE_DRAFT_NOTICE_URL);

/** 개정안은 2026년 12월 29일 국무회의에서 의결됐다 — 인사혁신처 보도자료(2026-12-29 원문 확인, payTablesFull2027.ts PAY_APPROVAL_2027) */
export const APPROVED_RELEASE = link("인사혁신처 2026년 12월 29일 보도자료(국무회의 의결)", "https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?boardId=bbs_0000000000000029&mode=view&cntId=4396");

/** 국방부가 2026년 12월 31일에 낸 '2027년 국방부 이렇게 달라집니다' — 하사·중사와 소위·중위 기본급 5.9%, 하사 1호봉 월평균 보수 300만1,970원 */
export const JUNIOR_ANNOUNCED = link("아주경제 2026년 12월 31일 보도(국방부 ‘2027년 국방부 이렇게 달라집니다’)", "https://www.ajunews.com/view/20261231143252824");

/** 2027년 예산과 추가 인상 — 공포되기 전의 글(next.intro)에만 쓰는 발표와 보도. 2026-12-26 에 열어 확인했다 */
export const JUNIOR_RAISE = link("정책브리핑 2027년 국방예산안(초급간부 기본급 5.9%)", "https://www.korea.kr/news/policyNewsView.do?newsId=148971153");
/** 국회를 통과한 2027년 국방예산 — 간부 급식비(2026년 월 13.7만원, 2027년 16만원)와 실무직 소령의 초과근무보전수당. 2027-01-02 에 첨부 원문을 읽었다 */
export const DEFENCE_BUDGET = link("국방부 2026년 12월 3일 보도자료(2027년 국방예산 확정)", "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792063");
export const BUDGET_PASSED = link("시대 2026년 12월 3일 보도(2027년 예산 국회 통과)", "https://www.sidae.com/article/2026120222091230857");

const ALLOWANCE_LAW = "공무원수당 등에 관한 규정";
export const POSITION_TABLE = table(ALLOWANCE_LAW, "15");
export const OVERTIME_GUIDE = rule("공무원보수 등의 업무지침", "제7장 별표 2");
export const BONUS_GUIDE = rule("공무원보수 등의 업무지침", "제8장 성과상여금 지급기준액");
export const allowance = (article: string) => law(ALLOWANCE_LAW, article);
export const allowanceTable = (no: string) => table(ALLOWANCE_LAW, no);
export const payRule = (article: string) => law("공무원보수규정", article);
export const payTable = (no: string) => table("공무원보수규정", no);

/** 근거가 있는 한 문장 */
export interface Fact {
  text: string;
  source: Source | readonly Source[];
}
/** 표의 한 줄. year 는 금액을 확인한 해 */
export interface FactRow {
  label: string;
  value: string;
  source: Source | readonly Source[];
  year?: PayYear;
}
/**
 * 2027년에 달라지는 것. pay 는 공무원보수규정, allowance 는 수당규정 개정안의 내용이다.
 * 공포되기 전에는 draft 를, 공포된 뒤에는 done 을 보인다(done 이 없으면 뺀다).
 */
export interface NextItem {
  kind: "pay" | "allowance";
  draft: string;
  done?: string;
}

export interface RankContent {
  /** 제목(37자 이내)과 설명(126자 이내). 공포 전의 설명에는 쪽이 2027년 예상 한 문장을 앞에 붙인다 */
  title: string;
  description: string;
  /** 첫 문단 — 처음 두 문장이 '얼마를 받나'의 답 */
  lead: readonly string[];
  /** 위쪽 칸 [이름, 금액, 설명] — 2027년 금액(공포 전에는 예상) */
  cards: readonly (readonly [string, string, string])[];
  /** 호봉표 아래, 이 계급에만 맞는 말 */
  tableNotes: readonly string[];
  extras: { title: string; facts: readonly Fact[]; rows: readonly FactRow[] };
  career: { title: string; facts: readonly Fact[]; rows: readonly FactRow[] };
  gap: { title: string; text: readonly string[]; compare: Compare };
  /** sources 는 공포되기 전의 intro 에 쓴 발표와 보도 — 봉급표가 공포되면 보이지 않는다 */
  next: { intro: string; sources?: readonly Source[]; steps: readonly (readonly [SteppedRank, number])[]; items: readonly NextItem[] };
  faq: readonly { question: string; answer: string }[];
}

/** 이웃 계급과 견주는 표 — 칸마다 [계급, 호봉]. label 은 '같은 10호봉'·'복무 7년' */
export interface Compare {
  label: string;
  columns: readonly (readonly [SteppedRank, number])[];
}

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
/** 약 226만원 */
export const about = (n: number) => `약 ${Math.round(n / 10_000).toLocaleString("ko-KR")}만원`;
/** 화면의 해의 봉급 */
export const pay = (name: SteppedRank, step: number) => tablePay(name, step);
export const payWon = (name: SteppedRank, step: number) => won(tablePay(name, step));
/** 두 봉급의 차이 */
export const payGap = (a: readonly [SteppedRank, number], b: readonly [SteppedRank, number]) => won(Math.abs(tablePay(...a) - tablePay(...b)));
/** 화면의 해의 평달 세후 — '약 226만원' */
export const net = (name: SteppedRank, step: number) => about(stepPay(name, step).net);
/** 세후 차이 — '약 11만원' */
export const netGap = (a: readonly [SteppedRank, number], b: readonly [SteppedRank, number]) => about(Math.abs(stepPay(...a).net - stepPay(...b).net));

/** 약 265만원에서 494만원 */
export const aboutRange = (low: number, high: number) => `${about(low)}에서 ${about(high).slice(2)}`;
export const netRange = (name: SteppedRank, from: number, to: number) => aboutRange(stepPay(name, from).net, stepPay(name, to).net);
const man = (n: number) => (n / 10_000).toFixed(1);
/** 제목과 첫 화면의 세후(만원) — 공포 전에는 '예상 298만원', 공포된 뒤에는 '298만원' */
export const headNet = (name: SteppedRank, step: number) => `${headConfirmed(name) ? "" : "예상 "}${Math.round(stepPay(name, step, { year: HEAD_YEAR }).net / 10_000)}만원`;
/** 제목 — '대위 월급 실수령액 2027 — 1호봉 예상 298만원, 호봉표' */
export const stepTitle = (name: SteppedRank, step: number) => `${name} 월급 실수령액 ${HEAD_YEAR} — ${step}호봉 ${headNet(name, step)}, 호봉표`;
/** 연봉제인 계급의 제목 — 연봉 한계액이 2027년 값일 때만 하한과 상한을 쓴다 */
export const annualTitle = (word: string, name: SteppedRank, step: number, range: { year: PayYear; low: number; high: number }) =>
  range.year === HEAD_YEAR
    ? `${word} ${range.year} — 세후 ${Math.round(range.low / 10_000)}만~${Math.round(range.high / 10_000)}만원, 연봉제`
    : `${word} ${HEAD_YEAR} — ${step}호봉 세후 ${headNet(name, step)}, 연봉제`;

/** 첫 화면의 칸 — 2027년 세후. 공포 전에는 예상이라 아래에 2026년 금액을 적는다 */
export const card = (
  label: string,
  name: SteppedRank,
  step: number,
  sub = headConfirmed(name) ? `봉급 ${payWon(name, step)}` : `2026년 ${man(stepPay(name, step).net)}만원`,
): readonly [string, string, string] => [label, `${man(stepPay(name, step, { year: HEAD_YEAR }).net)}만원`, sub];
/** 연봉제인 계급의 칸 — 아래에 그 호봉으로 정한 연봉 */
export const annualCard = (name: SteppedRank, step: number) => card(`${step}호봉 세후`, name, step, `연봉 ${won(stepPay(name, step, { year: HEAD_YEAR }).salary!)}`);

/** from 호봉에서 to 호봉까지 한 칸에 똑같이 오르면 그 금액, 아니면 null — 2027년 표에서는 고르지 않을 수 있다 */
export function evenStep(name: SteppedRank, from: number, to: number): string | null {
  const first = pay(name, from + 1) - pay(name, from);
  for (let step = from + 1; step < to; step += 1) if (pay(name, step + 1) - pay(name, step) !== first) return null;
  return won(first);
}
/** 봉급표가 끝난 뒤 1년마다 더하는 근속가봉 — 마지막 승급액과 같다(보수규정 제30조의2) */
export const afterTop = (name: SteppedRank, last: number) => payGap([name, last - 1], [name, last]);

/** 2027년 봉급표에서 오른 금액과 비율 — '96,000원(4.5%)'. 공포된 뒤의 문장에만 쓴다 */
export function raised(name: SteppedRank, step: number): string {
  const [before, after] = [tablePay(name, step, 2026), tablePay(name, step, 2027)];
  return `${won(after - before)}(${((after / before - 1) * 100).toFixed(1)}%)`;
}

/** 직급보조비 줄. 하사만 2027년 수당규정이 금액을 바꾼다 */
export const positionRow = (name: SteppedRank, note = ""): FactRow => ({
  label: "직급보조비",
  value: `월 ${won(positionPay(name))}${note && ` (${note})`}`,
  source: POSITION_TABLE,
  year: positionPay(name) === positionPay(name, 2026) ? 2026 : 2027,
});
/** 군 간부의 급식비 줄 — 금액은 militaryNetPay.ts MILITARY_MEAL(표의 세전과 세후에 들어 있다) */
export const MEAL_ROW: FactRow = MILITARY_2027_CONFIRMED
  ? { label: "급식비", value: `월 ${won(MILITARY_MEAL[2027])} (부대 밖에 살 때)`, source: DEFENCE_BUDGET, year: 2027 }
  : { label: "급식비", value: `월 ${won(MILITARY_MEAL[2026])}, 2027년부터 ${won(MILITARY_MEAL[2027])} (부대 밖에 살 때)`, source: DEFENCE_BUDGET, year: 2026 };
/** 위험근무수당을 받는 현장에서 시간외근무를 40시간 했을 때의 세후 */
export const fieldRow = (label: string, name: SteppedRank, step: number, note: string): FactRow => ({
  label,
  value: `${step}호봉 ${about(stepPay(name, step, { field: true, hours: 40 }).net)} (${note})`,
  source: [allowanceTable("8"), allowanceTable("9"), OVERTIME_GUIDE],
  year: yearOfRank(name),
});
/** 연봉 한계액 — 화면의 해의 표가 자료에 없으면 2026년 값과 그 해를 준다 */
export function annualLimit(grade: AnnualGrade): { year: PayYear; min: number; max: number } {
  const page = yearOfRank(grade);
  const year = ANNUAL_LIMITS[page] ? page : 2026;
  const [min, max] = ANNUAL_LIMITS[year]![grade];
  return { year, min, max };
}
/** 시간외근무 1시간 단가 줄 */
export const overtimeRow = (name: SteppedRank, note: string): FactRow => ({
  label: "시간외근무 1시간",
  value: `${won(overtimeHour(name))} (${note})`,
  source: OVERTIME_GUIDE,
  year: yearOfRank(name),
});
/** 정근수당과 명절휴가비 — 한 호봉을 본보기로 */
export function bonusRows(name: SteppedRank, step: number, who: string): readonly FactRow[] {
  const base = stepPay(name, step);
  const january = stepPay(name, step, { month: "january", hours: 0 });
  const plain = stepPay(name, step, { hours: 0 });
  const year = yearOfRank(name);
  return [
    { label: "정근수당 1회", value: `${won(january.gross - plain.gross)} (${who}, 1월과 7월)`, source: allowanceTable("2"), year },
    { label: "명절휴가비 1회", value: `${won(Math.floor(Math.round(base.pay * 60) / 100))} (${step}호봉, 설과 추석)`, source: allowance("제18조의3"), year },
  ];
}
/** 성과상여금 — 2026년 지급기준액에 등급 비율을 곱한 값(별표 2의4) */
export const performanceRow = (base: number, note = ""): FactRow => ({
  label: "성과상여금 1년",
  value: `S등급 ${about(base * 1.725)}, A등급 ${about(base * 1.25)}, B등급 ${about(base * 0.85)}${note && ` (${note})`}`,
  source: [BONUS_GUIDE, allowanceTable("2의4")],
  year: 2026,
});
export const isConfirmed = rankConfirmed;
