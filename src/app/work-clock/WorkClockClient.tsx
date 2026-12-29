"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AlertCircle, CalendarDays, Check, Clock3, Coffee, Flag, History, LockKeyhole, Pause, Play, Plus, RotateCcw, Settings2, ShieldCheck, Square, Timer, Toilet, Trash2, Utensils, Wallet } from "lucide-react";
import {
  calculatePeriodTotals, calculateSession, createWorkSession, DEFAULT_PAY_PROFILE,
  endBreak, estimateWeeklyRestAllowance, finishSession, getKstDayKey, getKstDayRange,
  getKstMonthRange, getPayRates, isValidPayProfile, loadWorkClockState, MAX_WORK_SESSIONS,
  saveWorkClockState, startBreak, WORK_CLOCK_STORAGE_KEY,
  type PayProfile, type WorkBreak, type WorkClockState, type WorkSession,
} from "@/lib/workClock";
import styles from "./work-clock.module.css";
import { trackCalcStart, trackCalcSuccess } from "@/lib/analytics";
import HolidayPayEstimate from "./HolidayPayEstimate";
import WorkCalendar from "./WorkCalendar";
import { buildWorkCalendarMonth, isWorkCalendarMonth } from "@/lib/workClockCalendar";
import Link from "@/components/AppLink";
import NumberInput from "@/components/NumberInput";
import KeepPlace from "@/components/play/KeepPlace";
import ClockHero from "./ClockHero";
import { clockNow, Live, MINUTE, useClock } from "./useClock";
import { addGoalFavorite, addTimerFavorite, createFocusTimer, defaultWorkClockExtras, focusRemaining as getFocusRemaining, getBreakReceipt, isFocusMinutes, parseWorkClockExtras, pauseFocusTimer, shiftLength, startChoices, startFocusTimer, withLunch, WORK_CLOCK_EXTRAS_KEY, type StartChoice, type WorkClockExtras } from "./workClockExtras";

const HOUR = 3_600_000;
const GOAL_KEY = "moneysalary:work-clock:goal:v1";
const won = (value: number) => Math.round(value).toLocaleString("ko-KR");
const timeText = (value: number) => new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false }).format(value);
const dateText = (value: number) => new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short" }).format(value);
const localInput = (value: number) => new Date(value + 9 * HOUR).toISOString().slice(0, 16);
const fromInput = (value: string) => value ? Date.parse(`${value}:00+09:00`) : NaN;
const duration = (milliseconds: number, seconds = false) => {
  const total = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total % 3600 / 60);
  return seconds ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}` : `${hours}시간 ${minutes}분`;
};
const breakLabels: Record<WorkBreak["kind"], string> = { rest: "잠깐 자리 비움", toilet: "화장실", meal: "식사" };
const breakIcons = { rest: Coffee, toilet: Toilet, meal: Utensils } as const;
const draftFrom = (profile: PayProfile) => ({ ...profile, amount: String(profile.amount), dailyHours: String(profile.dailyHours), workDaysPerWeek: String(profile.workDaysPerWeek), deductionPercent: String(profile.deductionPercent) });
type PayDraft = ReturnType<typeof draftFrom>;

export default function WorkClockClient({ mode = "full" }: { mode?: "full" | "home" }) {
  const isHome = mode === "home";
  const analyticsPath = isHome ? "/" : "/work-clock";
  const measuredStart = useRef(false);
  const manualDetailsRef = useRef<HTMLDetailsElement>(null);
  const manualStartRef = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<PayProfile>(DEFAULT_PAY_PROFILE);
  const [draft, setDraft] = useState<PayDraft>(draftFrom(DEFAULT_PAY_PROFILE));
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [saveEnabled, setSaveEnabled] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [unreadableSaved, setUnreadableSaved] = useState(false);
  const [staleStorage, setStaleStorage] = useState(false);
  const [recovered, setRecovered] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  /** 안내를 누른 자리 가까이에 보인다 — 첫 카드에서 눌렀으면 첫 카드 안, 아니면 근무 기록 아래 */
  const [noticeAt, setNoticeAt] = useState<"hero" | "panel">("panel");
  const [cheer, setCheer] = useState(false);
  /** 무엇이든 한 번 눌렀다 — 누른 단추가 사라질 때 키보드의 자리를 이어 준다(열자마자 초점을 옮기지는 않는다) */
  const [acted, setActed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(!isHome);
  const [startInput, setStartInput] = useState("");
  const [exactStartAt, setExactStartAt] = useState<number | null>(null);
  const [cutoffInput, setCutoffInput] = useState("");
  const [finishInput, setFinishInput] = useState("");
  const [breakPaid, setBreakPaid] = useState(false);
  const [month, setMonth] = useState("");
  const [selectedDay, setSelectedDay] = useState("");
  const [manualStart, setManualStart] = useState("");
  const [manualEnd, setManualEnd] = useState("");
  const [manualPauseAt, setManualPauseAt] = useState("");
  const [manualPauseMinutes, setManualPauseMinutes] = useState("60");
  const [goalAmount, setGoalAmount] = useState("5000");
  const [extras, setExtras] = useState<WorkClockExtras>(defaultWorkClockExtras);
  const [goalLabel, setGoalLabel] = useState("");
  const [focusMinutes, setFocusMinutes] = useState("25");
  const [weeklyHourly, setWeeklyHourly] = useState("");
  const [weeklyHours, setWeeklyHours] = useState("40");
  const [attendance, setAttendance] = useState(false);
  const [employment, setEmployment] = useState(false);
  const [clearConfirmation, setClearConfirmation] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [undo, setUndo] = useState<{ state: WorkClockState; goal: string; extras: WorkClockExtras; save: boolean; weeklyHours: string } | null>(null);

  useEffect(() => {
    const initialNow = Date.now();
    const today = getKstDayKey(initialNow);
    const saved = loadWorkClockState();
    if (saved) {
      setProfile(saved.profile);
      setDraft(draftFrom(saved.profile));
      // 주휴수당 '4주 평균 주 소정근로' 기본값도 저장된 근무 설정을 따른다(applyProfile 과 같은 식, 2026-11-15 b04-M02).
      setWeeklyHours(String(Math.min(40, saved.profile.dailyHours * saved.profile.workDaysPerWeek)));
      setSessions(saved.sessions);
      setSaveEnabled(true);
      setRecovered(saved.sessions.some((session) => session.endAt === null));
      try {
        const storedGoal = window.localStorage.getItem(GOAL_KEY);
        if (storedGoal && /^\d{1,9}$/.test(storedGoal) && Number(storedGoal) > 0) setGoalAmount(storedGoal);
        const rawExtras = window.localStorage.getItem(WORK_CLOCK_EXTRAS_KEY);
        const storedExtras = parseWorkClockExtras(rawExtras);
        if (storedExtras) {
          setExtras(storedExtras);
          setFocusMinutes(String(storedExtras.timer.durationMs / 60_000));
        } else if (rawExtras) {
          setSaveEnabled(false);
          setUnreadableSaved(true);
          setStorageError("저장된 즐겨찾기·타이머 설정을 읽지 못해 자동 저장을 멈췄습니다. 기존 데이터는 그대로 보관합니다. 확인 후 ‘설정·기록 모두 삭제’로 초기화할 수 있습니다.");
        }
      } catch { /* Storage status is reported when saving is requested. */ }
    } else {
      try {
        if (window.localStorage.getItem(WORK_CLOCK_STORAGE_KEY)) {
          setUnreadableSaved(true);
          setStorageError("저장된 기록을 읽지 못했습니다. 기존 데이터는 그대로 보관 중이며 덮어쓰지 않습니다. 필요하면 브라우저 데이터를 확인한 뒤 ‘설정·기록 모두 삭제’로 초기화해 주세요.");
        }
      } catch { /* Local storage is optional. */ }
    }
    setStartInput(localInput(initialNow));
    setExactStartAt(initialNow);
    setCutoffInput(localInput(initialNow + 8 * HOUR));
    setMonth(today.slice(0, 7));
    setSelectedDay(today);
    setManualStart(`${today}T09:00`);
    setManualEnd(`${today}T18:00`);
    setManualPauseAt(`${today}T12:00`);
    setReady(true);
  }, []);

  // Persist only on edits, never on timer ticks. No inputs or records leave the browser.
  useEffect(() => {
    if (!ready || !saveEnabled) return;
    const saved = saveWorkClockState({ version: 1, profile, sessions });
    let extrasSaved = true;
    try {
      window.localStorage.setItem(GOAL_KEY, goalAmount);
      window.localStorage.setItem(WORK_CLOCK_EXTRAS_KEY, JSON.stringify(extras));
    } catch { extrasSaved = false; }
    setStorageError(saved && extrasSaved ? "" : "브라우저 저장에 실패했습니다. 현재 기록은 이 탭에만 있으니 닫기 전에 확인해 주세요.");
  }, [ready, saveEnabled, profile, sessions, goalAmount, extras]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && ![WORK_CLOCK_STORAGE_KEY, GOAL_KEY, WORK_CLOCK_EXTRAS_KEY].includes(event.key)) return;
      setSaveEnabled(false);
      setStaleStorage(true);
      setUndo(null);
      setStorageError("다른 탭에서 기록이 바뀌어 이 탭의 자동 저장을 멈췄습니다. 다른 탭의 기록을 보려면 이 페이지를 새로고침해 주세요.");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const active = sessions.find((session) => session.endAt === null);
  // 화면 전체는 1분에 한 번, 그리고 예정 퇴근·집중이 끝나는 순간에만 다시 그린다. 초마다 바뀌는 글자는 <Live> 가 그린다.
  const edges = [active?.scheduledEndAt, extras.timer.endAt];
  useClock((at) => MINUTE(at) * 4 + edges.filter((edge) => typeof edge === "number" && at >= edge).length);
  const now = clockNow() || Date.UTC(2026, 0, 1);
  const openBreak = active?.breaks.find((pause) => pause.endAt === null);
  const activeTotals = active ? calculateSession(active, now) : null;
  const todayRange = getKstDayRange(now);
  const todayTotals = calculatePeriodTotals(sessions, todayRange.startAt, todayRange.endAt, now);
  const selectedMonthAt = /^\d{4}-\d{2}$/.test(month) ? Date.parse(`${month}-01T00:00:00+09:00`) : now;
  const monthRange = getKstMonthRange(Number.isFinite(selectedMonthAt) && selectedMonthAt >= Date.UTC(2000, 0, 1) - 9 * HOUR && selectedMonthAt < Date.UTC(2100, 0, 1) ? selectedMonthAt : now);
  const monthSessions = sessions.filter((session) => session.startAt < monthRange.endAt && (session.endAt ?? Math.min(now, session.scheduledEndAt)) > monthRange.startAt).sort((a, b) => b.startAt - a.startAt);
  const rates = getPayRates(profile);
  const weekly = estimateWeeklyRestAllowance({ ordinaryHourlyPay: weeklyHourly === "" ? rates.ordinaryHourlyEstimate ?? 0 : Number(weeklyHourly), scheduledWeeklyHours: Number(weeklyHours), attendanceConfirmed: attendance, employmentContinuesThroughRestDay: employment });
  const weeklyRateKnown = weeklyHourly !== "" || rates.ordinaryHourlyEstimate !== null;
  const goal = Number(goalAmount);
  const validGoal = Number.isFinite(goal) && goal > 0 && goal <= 999_999_999;
  const focusRemaining = getFocusRemaining(extras.timer, now);
  const focusRunning = extras.timer.status === "running" && focusRemaining > 0;
  const focusPaused = extras.timer.status === "paused" && focusRemaining > 0;
  const validFocusMinutes = isFocusMinutes(Number(focusMinutes));
  const latestBreakSession = sessions.slice().sort((a, b) => b.startAt - a.startAt).find((session) => session.breaks.some((pause) => pause.endAt !== null));
  const latestBreak = latestBreakSession?.breaks.slice().reverse().find((pause) => pause.endAt !== null);
  const receiptSession = openBreak && active ? active : latestBreakSession;
  const receiptBreak = openBreak ?? latestBreak;
  const minuteNow = Math.floor(now / 60_000) * 60_000;
  const calendarMonth = isWorkCalendarMonth(month) ? month : getKstDayKey(now).slice(0, 7);
  const calendar = useMemo(() => buildWorkCalendarMonth(calendarMonth, sessions, minuteNow), [calendarMonth, sessions, minuteNow]);
  const selectedCalendarDay = calendar.days.find((day) => day.key === selectedDay) ?? calendar.days[0];
  const selectedDaySessions = monthSessions.filter((session) => session.startAt < selectedCalendarDay.endAt && Math.min(session.endAt ?? now, now, session.scheduledEndAt) > selectedCalendarDay.startAt);
  const canAddSelectedDay = ready && !active && selectedCalendarDay.key <= getKstDayKey(now);
  const status = !active ? (todayTotals.elapsedMs > 0 ? "근무 종료" : "출근 전") : activeTotals?.capped ? "예정 퇴근 도달 · 계산 멈춤" : openBreak ? `${breakLabels[openBreak.kind]} 중 · ${openBreak.paid ? "유급" : "무급"}` : "근무 기록 중";

  const noticeText = error ? <p className={`${styles.notice} ${styles.error}`}><AlertCircle size={16} />{error}</p> : message ? <p className={styles.message}>{message}</p> : null;

  function run(action: () => void, where: "hero" | "panel" = "panel") {
    setActed(true);
    setNoticeAt(where);
    setError("");
    setMessage("");
    try { action(); } catch (caught) { setError(caught instanceof Error ? caught.message : "입력한 시간과 금액을 확인해 주세요."); }
  }

  function updateDraft(field: keyof PayDraft, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }));
  }

  function changeMonth(next: string) {
    if (!isWorkCalendarMonth(next)) return;
    setMonth(next);
    setSelectedDay(next === getKstDayKey(now).slice(0, 7) ? getKstDayKey(now) : `${next}-01`);
  }

  function addSelectedDay() {
    const day = selectedCalendarDay.key;
    setManualStart(`${day}T09:00`);
    setManualEnd(`${day}T18:00`);
    setManualPauseAt(`${day}T12:00`);
    if (manualDetailsRef.current) manualDetailsRef.current.open = true;
    manualStartRef.current?.focus();
  }

  function applyProfile() {
    run(() => {
      if ([draft.amount, draft.dailyHours, draft.workDaysPerWeek, draft.deductionPercent].some((value) => value.trim() === "")) throw new Error("급여, 근무시간, 공제율을 모두 입력해 주세요.");
      const next: PayProfile = { basis: draft.basis, amount: Number(draft.amount), dailyHours: Number(draft.dailyHours), workDaysPerWeek: Number(draft.workDaysPerWeek), deductionPercent: Number(draft.deductionPercent) };
      if (!isValidPayProfile(next)) throw new Error("금액은 0 이상, 하루 근무는 0.25~16시간, 주 근무는 1~7일 정수, 공제율은 0~100%로 입력해 주세요.");
      setUndo(null);
      setProfile(next);
      setWeeklyHours(String(Math.min(40, next.dailyHours * next.workDaysPerWeek)));
      setMessage(active ? "급여 설정을 저장했습니다. 진행 중인 근무는 출근 당시 설정을 유지하며, 다음 근무부터 새 설정을 씁니다." : "급여 설정을 적용했습니다. 이제 출근 시간을 확인하고 시작해 주세요.");
    });
  }

  function beginShift() {
    run(() => {
      if (sessions.length >= MAX_WORK_SESSIONS) throw new Error("최대 500개 근무를 기록할 수 있습니다. 오래된 기록을 삭제한 뒤 시작해 주세요.");
      const started = createWorkSession(profile, exactStartAt ?? fromInput(startInput), sessions, Date.now(), fromInput(cutoffInput));
      if (started.scheduledEndAt <= Date.now()) throw new Error("예정 퇴근시간을 현재 이후로 설정해 주세요. 지난 근무는 아래에서 직접 추가할 수 있습니다.");
      opened(started, "근무를 시작했습니다. 예정 퇴근시간에 수익 계산이 자동으로 멈춥니다.");
    });
  }

  function opened(session: WorkSession, text: string) {
    setUndo(null);
    setCheer(false);
    setSessions((previous) => [...previous, session].sort((a, b) => a.startAt - b.startAt));
    setMessage(text);
    // 휴대폰에서는 급여 설정이 근무 기록과 휴게 단추를 한 화면 아래로 밀어 둔다 — 근무를 시작하면 접는다(바꾼 설정은 다음 근무부터 쓰인다)
    if (window.matchMedia("(max-width: 720px)").matches) setSettingsOpen(false);
  }

  /** 첫 카드에서 한 번 눌러 시작한다. choice 가 없으면 지금부터. 이미 끝난 하루(done)는 점심을 빼고 통째로 넣는다 */
  function beginAt(choice: StartChoice | null) {
    run(() => {
      if (sessions.length >= MAX_WORK_SESSIONS) throw new Error("최대 500개 근무를 기록할 수 있습니다. 오래된 기록을 삭제한 뒤 시작해 주세요.");
      const at = Date.now();
      const started = createWorkSession(profile, choice?.startAt ?? at, sessions, at, choice?.endAt ?? at + shiftLength(profile.dailyHours));
      if (choice?.done) {
        opened(finishSession(withLunch(started, at) ?? started, started.scheduledEndAt), "오늘 9시부터 18시까지, 점심 1시간을 뺀 하루를 기록했습니다.");
        setCheer(true);
        trackCalcSuccess("work_clock", analyticsPath);
      } else opened(started, `근무를 시작했습니다. ${timeText(started.scheduledEndAt)}에 수익 계산이 자동으로 멈춥니다.`);
    }, "hero");
  }

  function takeLunchOut() {
    run(() => {
      const next = active && withLunch(active, Date.now());
      if (!next) throw new Error("점심시간이 다른 휴게 기록과 겹칩니다.");
      setUndo(null);
      setSessions((previous) => previous.map((session) => session.id === next.id ? next : session));
      setMessage("점심 12시부터 1시까지를 무급으로 뺐습니다.");
    }, "hero");
  }

  /** 첫 카드의 막대 — 다음 근무부터 쓰는 급여를 바로 바꾼다. 아래 급여 설정의 칸도 같은 값으로 맞춘다 */
  function setPay(next: Pick<PayProfile, "basis" | "amount">) {
    setUndo(null);
    setProfile((previous) => ({ ...previous, ...next }));
    setDraft((previous) => ({ ...previous, basis: next.basis, amount: String(next.amount) }));
  }

  function changeActive(action: "break" | "return" | "finish", recordedEnd?: number, kind: WorkBreak["kind"] = "rest") {
    run(() => {
      if (!active) return;
      const at = recordedEnd ?? Date.now();
      if (!Number.isFinite(at) || at > Date.now()) throw new Error("실제 퇴근시간을 현재 이전으로 입력해 주세요.");
      const next = action === "break" ? startBreak(active, kind, breakPaid, at) : action === "return" ? endBreak(active, at) : finishSession(active, at);
      setUndo(null);
      setSessions((previous) => previous.map((session) => session.id === active.id ? next : session));
      setRecovered(false);
      setMessage(action === "break" ? `${breakLabels[kind]} 시간을 ${breakPaid ? "유급" : "무급"}으로 기록합니다.` : action === "return" ? "복귀했습니다. 휴게 기록을 마치고 근무를 계속합니다." : "오늘도 수고했어요. 퇴근 기록을 남겼습니다.");
      if (action === "finish") {
        const nextStart = Date.now();
        setStartInput(localInput(nextStart));
        setExactStartAt(nextStart);
        setCutoffInput(localInput(nextStart + 8 * HOUR));
        setFinishInput("");
        setCheer(true);
        trackCalcSuccess("work_clock", analyticsPath);
      }
    });
  }

  function addManualShift(event: React.FormEvent) {
    event.preventDefault();
    run(() => {
      if (sessions.length >= MAX_WORK_SESSIONS) throw new Error("기록이 500개에 도달했습니다. 오래된 기록을 삭제해 주세요.");
      const startAt = fromInput(manualStart);
      const endAt = fromInput(manualEnd);
      const at = Date.now();
      if (!Number.isFinite(startAt) || startAt < Date.parse("2000-01-01T00:00:00+09:00")) throw new Error("지난 근무는 2000년 1월 1일 이후의 일시로 입력해 주세요.");
      if (!Number.isFinite(endAt) || endAt > at || endAt <= startAt) throw new Error("지난 근무의 퇴근시간은 출근 이후, 현재 이전이어야 합니다.");
      const pauseMinutes = Number(manualPauseMinutes);
      if (manualPauseMinutes.trim() === "" || !Number.isFinite(pauseMinutes) || pauseMinutes < 0 || pauseMinutes >= 1440) throw new Error("무급 휴게를 0~1439분으로 입력해 주세요.");
      let added = createWorkSession(profile, startAt, sessions, at, endAt);
      if (pauseMinutes > 0) {
        const pauseStart = fromInput(manualPauseAt);
        const pauseEnd = pauseStart + pauseMinutes * 60_000;
        if (!Number.isFinite(pauseStart) || pauseStart < startAt || pauseEnd > endAt) throw new Error("무급 휴게의 시작과 종료가 근무시간 안에 있어야 합니다.");
        added = startBreak(added, "rest", false, pauseStart);
        added = endBreak(added, pauseEnd);
      }
      added = finishSession(added, endAt);
      setUndo(null);
      setSessions((previous) => [...previous, added].sort((a, b) => a.startAt - b.startAt));
      setMonth(getKstDayKey(startAt).slice(0, 7));
      setSelectedDay(getKstDayKey(startAt));
      setMessage("지난 근무를 추가했습니다. 현재 급여 설정으로 기록했으며, 이후 설정을 바꿔도 이 기록은 유지됩니다.");
      trackCalcSuccess("work_clock", analyticsPath);
    });
  }

  function captureUndo() { setUndo({ state: { version: 1, profile, sessions }, goal: goalAmount, extras, save: saveEnabled, weeklyHours }); }

  function removeSession(id: string) {
    captureUndo();
    setSessions((previous) => previous.filter((session) => session.id !== id));
    setDeleteId(null);
    setMessage("근무 기록을 삭제했습니다. 아래에서 실행 취소할 수 있습니다.");
  }

  function clearAll() {
    captureUndo();
    setSaveEnabled(false);
    setSessions([]);
    setProfile(DEFAULT_PAY_PROFILE);
    setDraft(draftFrom(DEFAULT_PAY_PROFILE));
    setWeeklyHours(String(Math.min(40, DEFAULT_PAY_PROFILE.dailyHours * DEFAULT_PAY_PROFILE.workDaysPerWeek)));
    setGoalAmount("5000");
    setRecovered(false);
    setUnreadableSaved(false);
    setStaleStorage(false);
    setExtras(defaultWorkClockExtras());
    setFocusMinutes("25");
    setGoalLabel("");
    setClearConfirmation(false);
    try { window.localStorage.removeItem(WORK_CLOCK_STORAGE_KEY); window.localStorage.removeItem(GOAL_KEY); window.localStorage.removeItem(WORK_CLOCK_EXTRAS_KEY); setStorageError(""); }
    catch { setStorageError("브라우저 저장소 삭제에 실패했습니다. 브라우저의 사이트 데이터 설정에서 삭제할 수 있습니다."); }
    setMessage("급여 설정과 모든 근무 기록을 삭제했습니다. 이 탭을 닫기 전까지 실행 취소할 수 있습니다.");
  }

  function restoreDeleted() {
    if (!undo) return;
    setProfile(undo.state.profile);
    setDraft(draftFrom(undo.state.profile));
    // 삭제 직전 값 그대로(설정에서 나온 기본값이든 직접 고친 값이든) — 기록 1건 삭제 취소가 직접 입력을 덮지 않게.
    setWeeklyHours(undo.weeklyHours);
    setSessions(undo.state.sessions);
    setGoalAmount(undo.goal);
    setExtras(undo.extras);
    setFocusMinutes(String(undo.extras.timer.durationMs / 60_000));
    setSaveEnabled(undo.save);
    setUndo(null);
    setMessage("삭제 전 기록을 복원했습니다.");
  }

  function toggleStorage(enabled: boolean) {
    setUndo(null);
    if (enabled && staleStorage) {
      setError("다른 탭의 최신 기록을 보호하기 위해 저장을 멈췄습니다. 새로고침하여 최신 기록을 불러온 뒤 저장해 주세요.");
      return;
    }
    if (enabled && unreadableSaved) {
      setError("읽지 못한 기존 기록을 덮어쓰지 않도록 저장을 멈췄습니다. 기존 데이터를 확인한 뒤 ‘설정·기록 모두 삭제’로 초기화해 주세요.");
      return;
    }
    setSaveEnabled(enabled);
    setStorageError("");
    if (!enabled) {
      try { window.localStorage.removeItem(WORK_CLOCK_STORAGE_KEY); window.localStorage.removeItem(GOAL_KEY); window.localStorage.removeItem(WORK_CLOCK_EXTRAS_KEY); }
      catch { setStorageError("브라우저 저장소 삭제에 실패했습니다. 브라우저의 사이트 데이터 설정에서 삭제해 주세요."); }
      setMessage("이 브라우저에 저장된 기록을 지웠습니다. 현재 탭의 기록은 닫을 때까지 유지됩니다.");
    }
  }

  function chooseFocus(minutes: number) {
    if (focusRunning || focusPaused) return;
    setFocusMinutes(String(minutes));
    setExtras(previous => ({ ...previous, timer: createFocusTimer(minutes) }));
  }

  function beginFocus() {
    run(() => {
      const timer = focusPaused ? extras.timer : createFocusTimer(Number(focusMinutes));
      setExtras(previous => ({ ...previous, timer: startFocusTimer(timer, Date.now()) }));
    });
  }

  function saveGoalFavorite() {
    run(() => {
      const goals = addGoalFavorite(extras.goals, Number(goalAmount), goalLabel);
      setExtras(previous => ({ ...previous, goals }));
      setGoalLabel("");
      setMessage(saveEnabled ? "목표를 이 브라우저의 즐겨찾기에 추가했습니다." : "목표를 이 탭의 즐겨찾기에 추가했습니다. 다음 방문에도 쓰려면 브라우저 저장을 켜 주세요.");
    });
  }

  function saveTimerFavorite() {
    run(() => {
      const timerMinutes = addTimerFavorite(extras.timerMinutes, Number(focusMinutes));
      setExtras(previous => ({ ...previous, timerMinutes }));
      setMessage(saveEnabled ? "자주 쓰는 시간을 이 브라우저에 저장했습니다." : "자주 쓰는 시간을 이 탭에 추가했습니다. 다음 방문에도 쓰려면 브라우저 저장을 켜 주세요.");
    });
  }

  function markStarted(trusted: boolean) {
    if (!trusted || measuredStart.current) return;
    measuredStart.current = true;
    trackCalcStart("work_clock", analyticsPath);
  }

  return (
    <div id="work-clock-dashboard" className={`${styles.dashboard} ${isHome ? styles.homeDashboard : ""}`} onInputCapture={(event) => markStarted(event.nativeEvent.isTrusted)} onClickCapture={(event) => {
      if (event.target instanceof Element && event.target.closest("[data-work-clock-action]")) markStarted(event.nativeEvent.isTrusted);
    }}>
      {recovered && active && <div className={styles.notice}><History size={16} /><p>이전에 저장한 근무가 진행 중입니다. {dateText(active.startAt)} {timeText(active.startAt)} 출근 기록과 실제 퇴근시간을 확인해 주세요. 예정 퇴근 이후에는 금액이 늘어나지 않습니다.</p></div>}

      <div className={`${styles.storage} ${saveEnabled ? styles.storageEnabled : ""}`}>
        <label className={styles.checkbox}><input type="checkbox" checked={saveEnabled} disabled={!ready} onChange={(event) => toggleStorage(event.target.checked)} /><span><strong>회원가입 없이 이 브라우저에 저장하기</strong> (선택)<br />{saveEnabled ? "저장 켜짐 · 홈과 월급 시계에서 같은 기록을 불러옵니다." : "저장 꺼짐 · 새로고침하거나 탭을 닫으면 기록이 사라집니다."}</span></label>
        <details className={styles.storageMore} open={unreadableSaved || undefined}><summary>보관 방법과 삭제</summary>
          <p>급여와 근무 기록은 서버에 전송하지 않아요. 최대 500개 기록을 보관하며, 브라우저 사이트 데이터 삭제·시크릿 모드 종료 시 사라질 수 있습니다. 공용 기기에서는 저장을 끄세요.</p>
          <button type="button" className={styles.textButton} onClick={() => setClearConfirmation(true)}><Trash2 size={14} /> 설정·기록 모두 삭제</button>
        </details>
      </div>
      {storageError && <p className={`${styles.notice} ${styles.error}`} role="alert"><LockKeyhole size={16} />{storageError}</p>}
      {clearConfirmation && <div className={styles.confirmation} role="group" aria-label="모든 기록 삭제 확인"><p>급여 설정, 근무 기록, 목표·시간 즐겨찾기와 타이머를 삭제하고 브라우저 저장을 끕니다.</p><div className={styles.buttonRow}><button type="button" className={`${styles.button} ${styles.danger}`} onClick={clearAll}>모두 삭제</button><button type="button" className={styles.button} onClick={() => setClearConfirmation(false)}>취소</button></div></div>}

      <div className={styles.topGrid}>
        <ClockHero ready={ready} status={status} profile={profile} sessions={sessions} active={active} now={now} hourlyGross={rates.workHourlyGross} choices={ready && !active ? startChoices(now, profile.dailyHours, sessions) : []} cheer={cheer} acted={acted} day={dateText} time={timeText} span={duration} onPay={setPay} onStart={beginAt} onLunch={takeLunchOut}
          notice={<div aria-live="polite" aria-atomic="true">{noticeAt === "hero" && noticeText}</div>} />

        <details className={`${styles.panel} ${styles.paySettings}`} open={settingsOpen} onToggle={(event) => setSettingsOpen(event.currentTarget.open)}>
          <summary><h2 id="pay-settings-title" className={styles.panelTitle}><Settings2 size={18} /> 내 급여 설정</h2><span className={styles.settingsSummary}>{profile.basis === "annual" ? "연봉" : profile.basis === "monthly" ? "월급" : "시급"} {won(profile.amount)}원 · 공제 {profile.deductionPercent}%<br />{isHome ? "눌러서 내 금액으로 바꾸기" : "변경한 설정은 다음 근무부터 적용"}</span></summary>
          <div className={styles.settingsBody}>
          <div className={styles.basis} role="group" aria-label="급여 기준">
            {([ ["annual", "연봉"], ["monthly", "월급"], ["hourly", "시급"] ] as const).map(([basis, label]) => <button type="button" key={basis} aria-pressed={draft.basis === basis} onClick={() => setDraft((previous) => ({ ...previous, basis, amount: basis === "annual" ? "48000000" : basis === "monthly" ? "4000000" : "12000" }))}>{label}</button>)}
          </div>
          <div className={styles.fields}>
            <label className={`${styles.field} ${styles.fullField}`} htmlFor="work-pay">세전 {draft.basis === "annual" ? "연봉" : draft.basis === "monthly" ? "월급" : "시급"} (원)<NumberInput id="work-pay" manwonTo={draft.basis === "annual" ? 1_000_000_000 : draft.basis === "monthly" ? 100_000_000 : undefined} className={styles.input} inputMode="numeric" type="number" min="0" max="1000000000000" value={draft.amount} onChange={(event) => updateDraft("amount", event.target.value)} /></label>
            <label className={styles.field} htmlFor="work-hours">환산용 하루 근무 (시간)<input id="work-hours" className={styles.input} type="number" min="0.25" max="16" step="0.25" value={draft.dailyHours} onChange={(event) => updateDraft("dailyHours", event.target.value)} /></label>
            <label className={styles.field} htmlFor="work-days">환산용 주 근무일 (일)<input id="work-days" className={styles.input} type="number" min="1" max="7" step="1" value={draft.workDaysPerWeek} onChange={(event) => updateDraft("workDaysPerWeek", event.target.value)} /></label>
            <label className={`${styles.field} ${styles.fullField}`} htmlFor="work-deductions">세금·보험 합산 예상 공제율 (%)<input id="work-deductions" className={styles.input} type="number" min="0" max="100" step="0.1" value={draft.deductionPercent} onChange={(event) => updateDraft("deductionPercent", event.target.value)} /></label>
          </div>
          <div className={styles.ratePreview}><span>현재 적용된 근무시간당 환산</span><strong>{won(rates.workHourlyGross)}원</strong></div>
          <button type="button" data-work-clock-action className={`${styles.button} ${styles.primary} ${styles.wide}`} onClick={applyProfile}><Check size={16} /> 급여 설정 적용</button>
          <p className={styles.sectionSubtitle}>기본값은 예시입니다. 공제율은 급여명세서의 총 공제 ÷ 세전 급여로 조정하세요. 연봉·월급 환산 시급은 법정 통상시급과 다릅니다.</p>
          </div>
        </details>
      </div>

      <section className={`${styles.panel} ${styles.controlPanel}`} aria-labelledby="work-record-title">
        <div>
          <h2 id="work-record-title" className={styles.panelTitle}><Clock3 size={18} /> 오늘의 근무 기록</h2>
          <p className={styles.sectionSubtitle}>{active ? "예정 퇴근에 계산이 멈추고, 퇴근 버튼으로 기록을 마칩니다." : "분 단위로 맞추려면 여기서 시작하세요. 한국시간으로 기록해요."}</p>
          {!active ? <>
            <div className={`${styles.fields} ${styles.controlFields}`}>
              <label className={styles.field} htmlFor="shift-start">출근 일시<input id="shift-start" className={styles.input} type="datetime-local" value={startInput} onChange={(event) => { setStartInput(event.target.value); setExactStartAt(null); }} /></label>
              <label className={styles.field} htmlFor="shift-cutoff">예정 퇴근 일시<input id="shift-cutoff" className={styles.input} type="datetime-local" value={cutoffInput} onChange={(event) => setCutoffInput(event.target.value)} /></label>
            </div>
            <div className={styles.buttonRow}><button type="button" data-work-clock-action className={`${styles.button} ${styles.primary}`} disabled={!ready} onClick={beginShift}><Play size={16} /> 출근 · 기록 시작</button><button type="button" className={styles.textButton} disabled={!ready} onClick={() => { const at = Date.now(); setStartInput(localInput(at)); setExactStartAt(at); setCutoffInput(localInput(at + 8 * HOUR)); }}>현재 시각으로 맞추기</button></div>
          </> : <>
            <div className={styles.ratePreview}><span>{dateText(active.startAt)} {timeText(active.startAt)} 출근</span><strong><Live on>{(second) => duration(calculateSession(active, second).elapsedMs)}</Live></strong></div>
            <div className={styles.buttonRow}>{openBreak && !activeTotals?.capped && <button type="button" data-work-clock-action className={`${styles.button} ${styles.primary}`} onClick={() => changeActive("return")}><Play size={16} /> 업무 복귀</button>}<button type="button" data-work-clock-action className={`${styles.button} ${styles.blue}`} onClick={() => changeActive("finish")}><Square size={14} /> {activeTotals?.capped ? "예정 시각으로 퇴근 완료" : "퇴근 · 기록 마치기"}</button></div>
            <p className={styles.sectionSubtitle}>무급 휴게 {duration(activeTotals?.unpaidBreakMs ?? 0)} · 유급 휴식 {duration(activeTotals?.paidBreakMs ?? 0)}</p>
            {activeTotals?.capped && <p className={styles.sectionSubtitle}>예정 퇴근시간에 자동으로 계산을 멈췄어요. 잊고 켜 두어도 밤새 급여가 늘어나지 않습니다.</p>}
            <details className={styles.weeklyDetails}><summary>이미 퇴근했다면 실제 시각 입력</summary><div className={styles.weeklyFields}><label className={styles.field} htmlFor="shift-actual-end">실제 퇴근 일시<input id="shift-actual-end" className={styles.input} type="datetime-local" value={finishInput} onChange={(event) => setFinishInput(event.target.value)} /></label><button type="button" className={styles.button} onClick={() => changeActive("finish", fromInput(finishInput))}>입력한 시각으로 퇴근 기록</button><p className={styles.muted}>마지막 휴게 기록 이후, 현재 이전의 시각을 입력해 주세요. 예정 퇴근 이후는 예정 시각까지만 반영합니다.</p></div></details>
          </>}
        </div>
        <div className={styles.controlAside}>
          <div className={styles.breakControls}>
            <KeepPlace key={openBreak?.id ?? "none"} on={acted} />
            <h3 className={styles.panelTitle}>잠깐 자리 비우기</h3>
            <div className={styles.quickBreaks} role="group" aria-label="휴게 빠른 시작">
              {(["meal", "toilet", "rest"] as const).map(kind => { const Icon = breakIcons[kind]; return <button key={kind} type="button" data-work-clock-action className={styles.button} disabled={!active || !!openBreak || activeTotals?.capped} onClick={() => changeActive("break", undefined, kind)}><Icon aria-hidden size={18} />{breakLabels[kind]} 시작</button>; })}
            </div>
            <label className={styles.checkbox}><input type="checkbox" checked={breakPaid} disabled={!!openBreak} onChange={(event) => setBreakPaid(event.target.checked)} /><span>이 시간도 유급으로 환산하기<br />실제 회사 규정에 맞춰 직접 선택해 주세요. 기본값은 무급입니다.</span></label>
            {!active && <p className={styles.muted}>출근 기록을 시작하면 바로 사용할 수 있어요.</p>}
            {openBreak && <button type="button" data-work-clock-action className={`${styles.button} ${styles.primary}`} onClick={() => changeActive("return")}><Play size={15} /> 복귀 · 휴게 중단</button>}
          </div>
          {/* key: 휴게를 시작할 때마다 영수증이 새로 찍혀 나온다 */}
          <div key={openBreak?.id} className={styles.breakReceipt} data-open={openBreak ? "" : undefined} aria-live="off">
            <span>{receiptBreak ? `${openBreak ? "지금" : "최근"} ${breakLabels[receiptBreak.kind]} · ${receiptBreak.paid ? "유급 기록" : "무급 기록"}` : "잠깐 쉬어 간 시간도 기록해요"}</span>
            {receiptBreak && receiptSession ? <Live on={!!openBreak}>{(second) => {
              const breakReceipt = getBreakReceipt(receiptSession, receiptBreak, second);
              return <>
                <strong>{duration(breakReceipt.elapsedMs, true)}</strong>
                <dl className={styles.receiptAmounts}><div><dt>세전 시간 가치</dt><dd>{won(breakReceipt.hypotheticalGross)}원</dd></div><div><dt>공제 후 가정 환산</dt><dd>{won(breakReceipt.hypotheticalNet)}원</dd></div></dl>
                <p>이번 근무에 저장된 급여·공제율 {receiptSession.profile.deductionPercent}% 기준의 참고 금액입니다.</p>
                <p className={styles.receiptAccrued}>{receiptBreak.paid ? `누적에 반영된 공제 후 금액 ${won(breakReceipt.accruedNet)}원 · 위 전체 금액에 이미 포함됩니다.` : "무급이므로 이 시간의 실제 누적 반영액은 0원입니다. 위 시간 가치는 급여에 더하지 않아요."}</p>
                {openBreak && activeTotals?.capped && <p>예정 퇴근시간까지 계산했어요. 복귀 또는 퇴근으로 기록을 마쳐 주세요.</p>}
              </>;
            }}</Live> : <p>빠른 시작을 누르면 경과 시간과 세전·공제 후 시간 가치를 함께 보여 드려요.</p>}
          </div>
        </div>
      </section>

      <div aria-live="polite" aria-atomic="true">{noticeAt === "panel" && noticeText}</div>

      {!isHome && <div className={styles.bottomGrid}>
        <section className={styles.panel} aria-labelledby="goal-title">
          <h2 id="goal-title" className={styles.panelTitle}><Coffee size={19} /> 오늘의 작은 목표</h2>
          <p className={styles.sectionSubtitle}>공제 후 환산액으로 커피 한 잔까지.</p>
          <div className={styles.goalChoices}><button type="button" aria-pressed={goalAmount === "5000"} onClick={() => setGoalAmount("5000")}>커피 5천원</button><button type="button" aria-pressed={goalAmount === "12000"} onClick={() => setGoalAmount("12000")}>점심 1만2천원</button></div>
          <Live on={!!active}>{(second) => {
            const today = calculatePeriodTotals(sessions, todayRange.startAt, todayRange.endAt, second);
            const goalProgress = validGoal ? Math.min(100, today.net / goal * 100) : 0;
            return <div className={styles.goalNow}>
              {/* 번 만큼 차오르는 커피 — 다 차면 김이 오른다 */}
              <div className={styles.cup} role="progressbar" aria-label="오늘 목표 달성률" aria-valuenow={Math.floor(goalProgress)} aria-valuemin={0} aria-valuemax={100} data-full={goalProgress >= 100 ? "" : undefined} style={{ "--v": (goalProgress / 100).toFixed(4) } as CSSProperties}>
                <svg viewBox="0 0 88 80" aria-hidden="true">
                  <clipPath id="work-cup"><path d="M10 24h54v32a16 16 0 0 1-16 16H26a16 16 0 0 1-16-16Z" /></clipPath>
                  <g clipPath="url(#work-cup)"><path className={styles.cupSpace} d="M10 24h54v48H10Z" /><path className={styles.cupFill} d="M10 24h54v48H10Z" /></g>
                  <path className={styles.cupLine} d="M10 24h54v32a16 16 0 0 1-16 16H26a16 16 0 0 1-16-16ZM64 32h6a9 9 0 0 1 0 18h-6" />
                  <path className={styles.steam} pathLength={1} d="M28 17c-4-4 4-7 0-12" /><path className={styles.steam} pathLength={1} d="M44 17c-4-4 4-7 0-12" />
                </svg>
              </div>
              <p><b>{Math.floor(goalProgress)}%</b>{!validGoal ? "목표 금액을 1원 이상 입력해 주세요." : goalProgress >= 100 ? "목표 달성! 오늘의 시간을 잘 쌓고 있어요." : `${won(Math.max(0, goal - today.net))}원 남았어요`}</p>
            </div>;
          }}</Live>
          {extras.goals.length > 0 && <ul className={styles.favoriteList} aria-label="목표 즐겨찾기">{extras.goals.map(item => <li key={item.amount}><button type="button" className={styles.favoriteChoice} aria-pressed={Number(goalAmount) === item.amount} onClick={() => setGoalAmount(String(item.amount))}><span>{item.label}</span><strong>{won(item.amount)}원</strong></button><button type="button" className={styles.favoriteDelete} aria-label={`${item.label} ${won(item.amount)}원 즐겨찾기 삭제`} onClick={() => setExtras(previous => ({ ...previous, goals: previous.goals.filter(goal => goal.amount !== item.amount) }))}><Trash2 size={14} /></button></li>)}</ul>}
          <details className={styles.weeklyDetails}><summary>내 목표 직접 정하기</summary><div className={styles.weeklyFields}>
            <label className={styles.field} htmlFor="work-goal">내 목표 금액 (원)<NumberInput id="work-goal" className={styles.input} type="number" min="1" max="999999999" value={goalAmount} onChange={(event) => setGoalAmount(event.target.value)} /></label>
            <label className={styles.field} htmlFor="work-goal-label">즐겨찾기 이름 (선택)<input id="work-goal-label" className={styles.input} maxLength={24} placeholder="예: 책 한 권, 운동비" value={goalLabel} onChange={event => setGoalLabel(event.target.value)} /></label>
            <button type="button" className={styles.button} disabled={!ready || !validGoal} onClick={saveGoalFavorite}><Plus size={15} /> 이 목표 추가</button>
            <p className={styles.muted}>즐겨찾기 최대 8개 · {saveEnabled ? "이 브라우저에 저장돼요." : "현재 탭에서만 유지돼요. 위에서 브라우저 저장을 켜면 다음에도 사용할 수 있어요."}</p>
          </div></details>
        </section>

        <section className={styles.panel} aria-labelledby="focus-title">
          <h2 id="focus-title" className={styles.panelTitle}><Timer size={19} /> 내 시간에 맞춰 집중</h2>
          <p className={styles.sectionSubtitle}>할 일 하나를 끝낸 뒤 가볍게 몸을 풀어요.</p>
          <div className={styles.goalChoices} role="group" aria-label="집중 시간 선택">{[25, 50].map(minutes => <button type="button" key={minutes} disabled={focusRunning || focusPaused} aria-pressed={Number(focusMinutes) === minutes} onClick={() => chooseFocus(minutes)}>{minutes}분</button>)}</div>
          {extras.timerMinutes.length > 0 && <ul className={styles.favoriteList} aria-label="집중 시간 즐겨찾기">{extras.timerMinutes.map(minutes => <li key={minutes}><button type="button" className={styles.favoriteChoice} disabled={focusRunning || focusPaused} aria-pressed={Number(focusMinutes) === minutes} onClick={() => chooseFocus(minutes)}><strong>{minutes}분</strong></button><button type="button" className={styles.favoriteDelete} aria-label={`${minutes}분 즐겨찾기 삭제`} onClick={() => setExtras(previous => ({ ...previous, timerMinutes: previous.timerMinutes.filter(item => item !== minutes) }))}><Trash2 size={14} /></button></li>)}</ul>}
          <div className={styles.focusRing}>
            <Live on={focusRunning}>{(second) => {
              const left = getFocusRemaining(extras.timer, second);
              const seconds = Math.ceil(left / 1000);
              return <>
                <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" /><circle cx="60" cy="60" r="54" pathLength={1} className={styles.focusArc} style={{ "--v": (left / extras.timer.durationMs).toFixed(4) } as CSSProperties} /></svg>
                <div className={styles.focusClock} aria-live="off">{String(Math.floor(seconds / 60)).padStart(2, "0")}<span>:</span>{String(seconds % 60).padStart(2, "0")}</div>
              </>;
            }}</Live>
            <p className={styles.focusStatus} role="status">{focusRemaining === 0 ? "집중 완료" : focusRunning ? "집중 중" : focusPaused ? "일시정지" : "시작 전"}</p>
          </div>
          <div className={`${styles.buttonRow} ${styles.focusButtons}`}>{focusRunning ? <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => setExtras(previous => ({ ...previous, timer: pauseFocusTimer(previous.timer, Date.now()) }))}><Pause size={14} /> 일시정지</button> : <button type="button" className={`${styles.button} ${styles.primary}`} disabled={!ready || !validFocusMinutes} onClick={beginFocus}><Play size={14} /> {focusPaused ? "재개" : focusRemaining === 0 ? "다시 시작" : "집중 시작"}</button>}<button type="button" className={styles.button} disabled={!ready} onClick={() => { setFocusMinutes(String(extras.timer.durationMs / 60_000)); setExtras(previous => ({ ...previous, timer: createFocusTimer(previous.timer.durationMs / 60_000) })); }}><RotateCcw size={15} /> 초기화</button></div>
          <details className={styles.weeklyDetails}><summary>다른 시간으로 맞추기</summary><div className={styles.weeklyFields}>
            <label className={styles.field} htmlFor="focus-minutes">직접 입력 (1~180분)<input id="focus-minutes" className={styles.input} type="number" min="1" max="180" step="1" value={focusMinutes} disabled={focusRunning || focusPaused} onChange={event => { const value = event.target.value; setFocusMinutes(value); if (isFocusMinutes(Number(value))) setExtras(previous => ({ ...previous, timer: createFocusTimer(Number(value)) })); }} /></label>
            <button type="button" className={styles.button} disabled={!ready || !validFocusMinutes} onClick={saveTimerFavorite}><Plus size={15} /> 자주 쓰는 시간 추가</button>
            <p className={styles.muted}>{saveEnabled ? "즐겨찾기와 타이머 상태를 이 브라우저에 저장해요. 실행 중에는 창을 닫아도 시간이 계속 흘러요." : "즐겨찾기와 타이머는 현재 탭에서만 유지돼요. 다음 방문에도 쓰려면 위에서 브라우저 저장을 켜 주세요."}</p>
          </div></details>
          <p className={styles.sectionSubtitle}>{focusRemaining === 0 ? "집중 완료. 어깨를 펴고 잠깐 쉬어 가세요. " : ""}시간을 바꾸려면 초기화해 주세요. 다른 창을 보아도 실제 경과 시간으로 계산해요. 근무·급여 기록에는 영향을 주지 않습니다.</p>
        </section>

        <section className={styles.panel} aria-labelledby="weekly-title">
          <h2 id="weekly-title" className={styles.panelTitle}><Wallet size={19} /> 주휴수당 따로 확인</h2>
          <p className={styles.sectionSubtitle}>요건을 확인한 한 주의 참고 금액입니다.</p>
          <div className={styles.featureValue}>{weekly.eligible && weeklyRateKnown ? `${won(weekly.amount)}원` : "요건 확인 필요"}</div>
          <label className={styles.checkbox}><input type="checkbox" checked={attendance} onChange={(event) => setAttendance(event.target.checked)} />해당 주 소정근로일을 개근했어요</label>
          <label className={styles.checkbox}><input type="checkbox" checked={employment} onChange={(event) => setEmployment(event.target.checked)} />주휴일까지 근로관계가 유지돼요</label>
          <p className={styles.muted}>{weeklyRateKnown ? weekly.reason : "통상시급을 입력해야 계산할 수 있습니다."}</p>
          <details className={styles.weeklyDetails}><summary>통상시급과 근로시간 입력</summary><div className={styles.weeklyFields}>
            <label className={styles.field} htmlFor="weekly-hourly">통상시급 (원)<NumberInput id="weekly-hourly" className={styles.input} type="number" min="0" max="1000000000" placeholder={rates.ordinaryHourlyEstimate === null ? "직접 입력해 주세요" : won(rates.ordinaryHourlyEstimate)} value={weeklyHourly} onChange={(event) => setWeeklyHourly(event.target.value)} /></label>
            <p className={styles.muted}>{rates.ordinaryHourlyEstimate === null ? "현재 근무 형태는 자동 통상시급 추정을 지원하지 않습니다." : `미입력 시 ${won(rates.ordinaryHourlyEstimate)}원 사용${profile.basis === "hourly" ? " (입력 시급)" : " (월급 ÷ 209시간, 전액 통상임금 가정)"}`}</p>
            <label className={styles.field} htmlFor="weekly-hours">4주 평균 주 소정근로 (시간)<input id="weekly-hours" className={styles.input} type="number" min="0" max="40" step="0.5" value={weeklyHours} onChange={(event) => setWeeklyHours(event.target.value)} /></label>
          </div></details>
          <p className={styles.muted}>오늘·월 누적에 더하지 않아요. 월급·연봉에 이미 포함될 수 있습니다.</p>
        </section>
      </div>}

      {!isHome && <HolidayPayEstimate ordinaryHourlyDefault={rates.ordinaryHourlyEstimate} />}

      <section className={styles.panel} aria-labelledby="history-title">
        <div className={styles.historyHeader}><div><h2 id="history-title" className={styles.panelTitle}><CalendarDays size={19} /> 차곡차곡, 나의 근무 달력</h2><p className={styles.sectionSubtitle}>기록한 시간만 합산합니다. 월급 전체, 주휴·연장·휴일 가산수당은 자동으로 더하지 않아요.</p></div><label className={styles.field} htmlFor="history-month">조회 월 (한국시간)<input id="history-month" className={`${styles.input} ${styles.monthInput}`} type="month" min="2000-01" max="2099-12" value={month} onChange={(event) => changeMonth(event.target.value)} /></label></div>
        <Live on={!!active}>{(second) => {
          const total = calculatePeriodTotals(sessions, monthRange.startAt, monthRange.endAt, second);
          return <dl className={styles.monthTotals} aria-live="off"><div><dt>이 달 세전 환산</dt><dd>{won(total.gross)}원</dd></div><div><dt>예상 공제 후</dt><dd>{won(total.net)}원</dd></div><div><dt>유급 기록</dt><dd>{duration(total.paidMs)}</dd></div></dl>;
        }}</Live>
        {ready ? <>
          <WorkCalendar month={calendarMonth} days={calendar.days} firstWeekday={calendar.firstWeekday} today={getKstDayKey(now)} selectedDay={selectedCalendarDay.key} onMonthChange={changeMonth} onSelectDay={setSelectedDay} />
          <section className={styles.selectedDay} aria-labelledby="selected-work-day">
            <div className={styles.historyHeader}><div><h3 id="selected-work-day" className={styles.panelTitle}>{dateText(selectedCalendarDay.startAt)}의 기록</h3><Live on={!!active}>{(second) => {
              const total = calculatePeriodTotals(sessions, selectedCalendarDay.startAt, selectedCalendarDay.endAt, second);
              return <p className={styles.sectionSubtitle}>세전 {won(total.gross)}원 · 예상 공제 {won(total.deduction)}원 · 공제 후 {won(total.net)}원<br />유급 {duration(total.paidMs)} · 무급 휴게 {duration(total.unpaidBreakMs)}</p>;
            }}</Live></div><button type="button" className={styles.button} disabled={!canAddSelectedDay} onClick={addSelectedDay}>이 날짜에 근무 추가</button></div>
            {selectedDaySessions.length ? <ul className={styles.dayRecords}>{selectedDaySessions.map((session) => {
              const total = calculateSession(session, now, selectedCalendarDay);
              return <li key={session.id}><span>{timeText(Math.max(session.startAt, selectedCalendarDay.startAt))} → {session.endAt === null && now < session.scheduledEndAt && now < selectedCalendarDay.endAt ? "근무 중" : timeText(Math.min(session.endAt ?? session.scheduledEndAt, selectedCalendarDay.endAt))}{session.startAt < selectedCalendarDay.startAt ? " · 전날부터 이어짐" : ""}{(session.endAt ?? session.scheduledEndAt) > selectedCalendarDay.endAt ? " · 다음 날로 이어짐" : ""}</span><strong>공제 후 {won(total.net)}원</strong></li>;
            })}</ul> : <p className={styles.muted}>{selectedCalendarDay.key > getKstDayKey(now) ? "아직 지나지 않은 날짜입니다. 실제 근무한 기록만 추가할 수 있어요." : "이 날짜에는 기록한 근무가 없어요."}</p>}
            {active && <p className={styles.sectionSubtitle}>지난 근무를 추가하려면 진행 중인 근무를 먼저 마쳐 주세요.</p>}
          </section>
        </> : <div className={styles.empty}>내 브라우저의 근무 달력을 준비하고 있어요.</div>}
        <details className={styles.monthHistory} open={isHome ? undefined : true}><summary>이 달 전체 근무 목록 · {monthSessions.length}개</summary>
        {monthSessions.length === 0 ? <div className={styles.empty}><Flag size={23} className="mx-auto mb-2" /><p>아직 이 달에 기록한 근무가 없어요.<br />오늘 출근을 시작하거나 지난 근무를 추가해 보세요.</p></div> : <div className={styles.historyList}>{monthSessions.map((session) => {
          const total = calculateSession(session, now, monthRange);
          return <div key={session.id} className={styles.historyRow}><div><strong>{dateText(session.startAt)}{session.endAt === null ? " · 진행 중" : ""}</strong><p>{timeText(session.startAt)} → {session.endAt !== null ? `${getKstDayKey(session.startAt) !== getKstDayKey(session.endAt) ? `${getKstDayKey(session.endAt).slice(5)} ` : ""}${timeText(session.endAt)}` : "근무 중"} · 유급 {duration(total.paidMs)}</p></div><div className={styles.historyAmount}><strong>{won(total.net)}원</strong><p>세전 {won(total.gross)}원 · 공제 {session.profile.deductionPercent}%</p></div><button type="button" className={styles.iconButton} aria-label={`${dateText(session.startAt)} ${timeText(session.startAt)} 근무 삭제`} onClick={() => setDeleteId(session.id)}><Trash2 size={14} /></button></div>;
        })}</div>}
        {deleteId && <div className={styles.confirmation} role="group" aria-label="근무 삭제 확인"><p>선택한 근무와 휴게 기록을 삭제할까요?</p><div className={styles.buttonRow}><button type="button" className={`${styles.button} ${styles.danger}`} onClick={() => removeSession(deleteId)}>이 기록 삭제</button><button type="button" className={styles.button} onClick={() => setDeleteId(null)}>취소</button></div></div>}
        <p className={styles.sectionSubtitle}>자정을 넘긴 근무는 각 날짜·월에 해당하는 시간만 나눠 합산해요. 기록별 금액은 조회 월에 해당하는 부분입니다.</p>
        </details>

        <details ref={manualDetailsRef} className={styles.manualDetails}><summary>+ 지난 근무 직접 추가하기</summary><form className={styles.manualForm} onSubmit={addManualShift}>
          <p className={styles.muted}>현재 적용된 급여 설정을 사용합니다. 출퇴근과 무급 휴게의 실제 일시를 입력하세요. 한 근무는 최대 24시간입니다.</p>
          <div className={styles.fields}><label className={styles.field} htmlFor="manual-start">출근 일시<input ref={manualStartRef} id="manual-start" className={styles.input} type="datetime-local" required value={manualStart} onChange={(event) => setManualStart(event.target.value)} /></label><label className={styles.field} htmlFor="manual-end">퇴근 일시<input id="manual-end" className={styles.input} type="datetime-local" required value={manualEnd} onChange={(event) => setManualEnd(event.target.value)} /></label><label className={styles.field} htmlFor="manual-pause-minutes">무급 휴게 (분, 없으면 0)<input id="manual-pause-minutes" className={styles.input} type="number" min="0" max="1439" required value={manualPauseMinutes} onChange={(event) => setManualPauseMinutes(event.target.value)} /></label><label className={styles.field} htmlFor="manual-pause-start">무급 휴게 시작 일시<input id="manual-pause-start" className={styles.input} type="datetime-local" disabled={Number(manualPauseMinutes) === 0} required={Number(manualPauseMinutes) > 0} value={manualPauseAt} onChange={(event) => setManualPauseAt(event.target.value)} /></label></div>
          <div className={styles.buttonRow}><button type="submit" data-work-clock-action disabled={!!active || !ready} className={`${styles.button} ${styles.primary}`}><Check size={16} /> 지난 근무 추가</button>{active && <span className={styles.muted}>진행 중인 근무를 먼저 마쳐 주세요.</span>}</div>
        </form></details>
      </section>

      {isHome && <Link href="/work-clock" className={styles.fullClockLink}>주휴·휴일수당, 커피값 목표, 집중 타이머까지 → 월급 시계 전체 보기</Link>}
      {undo && <div className={styles.buttonRow}><button type="button" className={styles.button} onClick={restoreDeleted}><RotateCcw size={15} /> 마지막 삭제 실행 취소</button><span className={styles.muted}>다음 급여·근무 변경 또는 탭 종료 전까지 복원할 수 있어요.</span></div>}
      <p className={styles.muted}><ShieldCheck size={14} className="mr-1 inline" /> 개인용 환산 도구이며 회사의 근태·급여 증빙이 아닙니다. 휴게 유급 여부와 실제 수당은 근로계약 및 급여명세서를 확인하세요.</p>
    </div>
  );
}
