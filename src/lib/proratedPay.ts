// 월급 일할계산 — 달 중간에 입사하거나 퇴사한 달, 무급으로 쉰 달의 세전 월급.
//
// 나누는 법은 근로기준법에 없다. 고용노동부 답변(2026-12-27 확인):
//  - '월급액 ÷ 그 달의 날수 × 일한 기간'이 일반적이고, '월급액 ÷ 소정근로일 × 근로일'(유급으로 치는 날 포함)로도 할 수 있다. 회사 규정이 있으면 그 방식이 먼저다
//    (근기 1455-24422, 1981.8.11.) https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202408190924565620970
//  - 어느 방식이든 시간급으로 바꿔 최저임금보다 적으면 안 된다. 보기: 월 2,010,580원, 2024년 1월 2~11일 → 648,574원 ÷ (8시간 × 8일 + 주휴 8시간) = 9,008원 < 9,860원
//    https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202404300256431510306
//
// 하루 8시간·주 5일(토요일 무급, 일요일 주휴)로 센다. 평일의 공휴일은 유급이라 근무일과 같이 센다.
import { MINIMUM_WAGE_2024, MINIMUM_WAGE_2025, MINIMUM_WAGE_2026, MINIMUM_WAGE_2027, MONTHLY_HOURS } from "@/config/minimumWage";

const HOURS = 8;
const WAGES = [MINIMUM_WAGE_2024, MINIMUM_WAGE_2025, MINIMUM_WAGE_2026, MINIMUM_WAGE_2027];

/** 그 해의 최저시급 — 아직 정해지지 않은 해는 가장 늦게 정해진 것 */
export const minimumHourly = (year: number): number =>
  (WAGES.find((wage) => wage.year === year) ?? WAGES[year < WAGES[0].year ? 0 : WAGES.length - 1]).hourly;

export type ProrateKind = "join" | "leave" | "unpaid";

export interface ProrateInput {
  /** 세전 월급 */
  salary: number;
  kind: ProrateKind;
  /** 첫 출근일·마지막 근무일·쉬기 시작한 날 — 20270111 꼴 */
  day: number;
  /** 무급으로 쉰 근무일 */
  off?: number;
}

/** 달력의 몇째 날부터 몇째 날까지 — 고용노동부 보기처럼 양 끝을 직접 줄 때 */
export function prorateSpan(salary: number, year: number, month: number, from: number, to: number, off = 0) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const paidBetween = (a: number, b: number) => {
    let n = 0;
    for (let d = a; d <= b; d++) if (new Date(Date.UTC(year, month - 1, d)).getUTCDay() !== 6) n++;
    return n;
  };
  /** 월급을 주는 날(달력), 유급으로 치는 날(토요일을 뺀 날) */
  const paidDays = paidBetween(1, days), paid = paidBetween(from, to) - off;
  /** 유급으로 치는 날이 하나도 없다(그 기간을 모두 무급으로 쉼) — 남은 토요일이나 209시간의 끝수도 월급이 없다 */
  const none = paid === 0 && off > 0;
  const worked = none ? 0 : to - from + 1 - off;
  const full = from === 1 && to === days;
  const hourly = minimumHourly(year);
  const byCalendar = (salary * worked) / days;
  const byWorkdays = (salary * paid) / paidDays;
  // 한 달을 다 다닌 사람은 빠진 시간만 빼고, 중간에 들어오거나 나간 사람은 일한 시간만 준다
  const hours = none ? 0 : full ? MONTHLY_HOURS - HOURS * off : Math.min(MONTHLY_HOURS, HOURS * paid);
  const byHours = (salary * hours) / MONTHLY_HOURS;
  return { days, worked, paidDays, paid, hours, byCalendar, byWorkdays, byHours, floor: hourly * hours, fullTime: salary >= hourly * MONTHLY_HOURS };
}

/** 넣은 날짜와 일수가 맞지 않으면 까닭을 돌려준다 */
export function prorate({ salary, kind, day, off = 0 }: ProrateInput): ReturnType<typeof prorateSpan> | string {
  const year = Math.floor(day / 10_000), month = Math.floor(day / 100) % 100, date = day % 100;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (!Number.isInteger(day) || year < 2000 || year > 2100 || month < 1 || month > 12 || date < 1 || date > days) return "날짜를 골라 주세요.";
  if (!Number.isInteger(off)) return "무급 일수는 하루 단위로 넣어 주세요.";
  const [from, to] = kind === "join" ? [date, days] : kind === "leave" ? [1, date] : [1, days];
  const out = prorateSpan(salary, year, month, from, to, off);
  if (kind === "unpaid" && off === 0) return "무급 근무일을 넣어 주세요.";
  return out.paid < 0 ? `그 기간의 유급일은 ${out.paid + off}일입니다. 무급 일수를 그 안으로 넣어 주세요.` : out;
}
