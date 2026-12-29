import { getKstDayRange, getPayRates, isValidWorkSession, type WorkBreak, type WorkSession } from "@/lib/workClock";

export const WORK_CLOCK_EXTRAS_KEY = "moneysalary:work-clock:extras:v1";
export const MAX_FAVORITES = 8;
const MINUTE = 60_000;
export type FocusTimer = { status: "idle" | "running" | "paused"; durationMs: number; remainingMs: number; endAt: number | null };
export type GoalFavorite = { label: string; amount: number };
export type WorkClockExtras = { version: 1; goals: GoalFavorite[]; timerMinutes: number[]; timer: FocusTimer };

export function isFocusMinutes(value: number) { return Number.isInteger(value) && value >= 1 && value <= 180; }
export function createFocusTimer(minutes = 25): FocusTimer {
  if (!isFocusMinutes(minutes)) throw new Error("집중 시간은 1~180분 정수로 입력해 주세요.");
  return { status: "idle", durationMs: minutes * MINUTE, remainingMs: minutes * MINUTE, endAt: null };
}
export function focusRemaining(timer: FocusTimer, now: number) {
  return timer.status === "running" && timer.endAt !== null
    ? Math.min(timer.durationMs, Math.max(0, timer.endAt - now)) : timer.remainingMs;
}
export function startFocusTimer(timer: FocusTimer, now: number): FocusTimer {
  const remainingMs = timer.status === "paused" && timer.remainingMs > 0 ? timer.remainingMs : timer.durationMs;
  return { ...timer, status: "running", remainingMs, endAt: now + remainingMs };
}
export function pauseFocusTimer(timer: FocusTimer, now: number): FocusTimer {
  return { ...timer, status: "paused", remainingMs: focusRemaining(timer, now), endAt: null };
}
export function defaultWorkClockExtras(): WorkClockExtras {
  return { version: 1, goals: [], timerMinutes: [], timer: createFocusTimer() };
}

export function addGoalFavorite(goals: GoalFavorite[], amount: number, label: string): GoalFavorite[] {
  if (!Number.isInteger(amount) || amount < 1 || amount > 999_999_999) throw new Error("목표 금액을 1~999,999,999원 정수로 입력해 주세요.");
  const cleanLabel = label.trim() || `${amount.toLocaleString("ko-KR")}원 목표`;
  if (cleanLabel.length > 24) throw new Error("목표 이름은 24자 이내로 입력해 주세요.");
  if (goals.some(goal => goal.amount === amount)) throw new Error("이미 즐겨찾기에 있는 금액입니다.");
  if (goals.length >= MAX_FAVORITES) throw new Error("목표 즐겨찾기는 최대 8개입니다. 기존 목표를 지운 뒤 추가해 주세요.");
  return [...goals, { amount, label: cleanLabel }];
}
export function addTimerFavorite(presets: number[], minutes: number): number[] {
  if (!isFocusMinutes(minutes)) throw new Error("집중 시간은 1~180분 정수로 입력해 주세요.");
  if ([25, 50, ...presets].includes(minutes)) throw new Error("이미 선택할 수 있는 시간입니다.");
  if (presets.length >= MAX_FAVORITES) throw new Error("시간 즐겨찾기는 최대 8개입니다. 기존 시간을 지운 뒤 추가해 주세요.");
  return [...presets, minutes];
}

/** Extras are optional and separate from immutable wage/attendance snapshots. */
export function parseWorkClockExtras(raw: string | null): WorkClockExtras | null {
  if (!raw || raw.length > 5000) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || data.version !== 1 || !Array.isArray(data.goals) || data.goals.length > MAX_FAVORITES
      || !Array.isArray(data.timerMinutes) || data.timerMinutes.length > MAX_FAVORITES) return null;
    const goals: GoalFavorite[] = [];
    for (const item of data.goals) {
      if (!item || typeof item.label !== "string" || !item.label.trim()) return null;
      goals.push(...addGoalFavorite(goals, item.amount, item.label).slice(-1));
    }
    const timerMinutes: number[] = [];
    for (const minutes of data.timerMinutes) timerMinutes.push(...addTimerFavorite(timerMinutes, minutes).slice(-1));
    const timer = data.timer;
    if (!timer || !["idle", "running", "paused"].includes(timer.status) || !Number.isFinite(timer.durationMs) || !isFocusMinutes(timer.durationMs / MINUTE)
      || !Number.isFinite(timer.remainingMs) || timer.remainingMs < 0 || timer.remainingMs > timer.durationMs) return null;
    if (timer.status === "running" ? !Number.isFinite(timer.endAt) || timer.endAt <= 0 || timer.endAt > 253_402_214_400_000 : timer.endAt !== null) return null;
    if (timer.status === "idle" && timer.remainingMs !== timer.durationMs) return null;
    return { version: 1, goals, timerMinutes, timer: { status: timer.status, durationMs: timer.durationMs, remainingMs: timer.remainingMs, endAt: timer.endAt } };
  } catch { return null; }
}

/** The recorded profile and scheduled cutoff also apply to break receipts. */
export function getBreakReceipt(session: WorkSession, pause: WorkBreak, now: number) {
  const endAt = Math.min(now, pause.endAt ?? now, session.endAt ?? now, session.scheduledEndAt);
  const elapsedMs = Math.max(0, endAt - Math.max(session.startAt, pause.startAt));
  const gross = elapsedMs / 3_600_000 * getPayRates(session.profile).workHourlyGross;
  const net = gross * (1 - session.profile.deductionPercent / 100);
  return { elapsedMs, hypotheticalGross: gross, hypotheticalNet: net, accruedGross: pause.paid ? gross : 0, accruedNet: pause.paid ? net : 0 };
}

const HOUR = 60 * MINUTE;
/** 회사에 머무는 시간 — 하루 근무에 법정 휴게(4시간 이상 30분, 8시간 이상 1시간)를 더한다 */
export const shiftLength = (dailyHours: number) => (dailyHours + (dailyHours >= 8 ? 1 : dailyHours >= 4 ? 0.5 : 0)) * HOUR;

export type StartChoice = { label: string; startAt: number; endAt: number; done: boolean };
/**
 * 한 번 눌러 시작하는 출근 시각. 이미 지난 정각 가운데 근무가 아직 끝나지 않았고 다른 기록과 겹치지 않는 것만 내놓는다.
 * 9시 출근의 하루가 이미 끝난 저녁에는 그날을 통째로 넣는 것 하나만(하루 8시간일 때).
 */
export function startChoices(now: number, dailyHours: number, sessions: WorkSession[]): StartChoice[] {
  const day = getKstDayRange(now).startAt;
  const hour = Math.floor((now - day) / HOUR);
  const at = (h: number): StartChoice => ({ label: `${h}시`, startAt: day + h * HOUR, endAt: day + h * HOUR + shiftLength(dailyHours), done: false });
  const free = ({ startAt, endAt }: StartChoice) => !sessions.some((session) => startAt < (session.endAt ?? session.scheduledEndAt) && endAt > session.startAt);
  const nine = at(9);
  if (dailyHours === 8 && nine.endAt <= now && free(nine)) return [{ ...nine, label: "오늘 9~18시", done: true }];
  return (hour >= 7 && hour < 19 ? [7, 8, 9, 10] : [hour - 2, hour - 1, hour]).filter((h) => h >= 0).map(at)
    .filter((choice) => choice.startAt <= now && choice.endAt > now && free(choice));
}

/** 이미 지나간 점심(12~1시)을 무급 휴게로 넣는다. 그 시간이 근무 안에 있고 다른 휴게와 겹치지 않을 때만 — 아니면 null */
export function withLunch(session: WorkSession, now: number): WorkSession | null {
  const startAt = getKstDayRange(session.startAt).startAt + 12 * HOUR;
  const endAt = startAt + HOUR;
  if (session.startAt > startAt || endAt > Math.min(now, session.endAt ?? now, session.scheduledEndAt)) return null;
  if (session.breaks.some((pause) => pause.startAt < endAt && (pause.endAt ?? now) > startAt)) return null;
  const lunch: WorkBreak = { id: `lunch-${startAt}`, startAt, endAt, kind: "meal", paid: false };
  const next = { ...session, breaks: [...session.breaks, lunch].sort((a, b) => a.startAt - b.startAt) };
  return isValidWorkSession(next, now) ? next : null;
}
