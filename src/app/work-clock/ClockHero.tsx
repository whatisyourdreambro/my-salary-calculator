"use client";

// 월급 시계의 첫 카드 (2026-12-28) — 급여를 밀고 출근 시각을 한 번 누르면 바로 돈이 쌓인다.
// 종전에는 0원만 보이고, 시작 단추는 저장 안내·급여 설정·날짜 칸을 지나 휴대폰 두 화면 아래에 있었다.
//  - 출근 전: 급여 막대와 출근 시각.  근무 중: 하루 길을 걷는 사람과 오늘 번 돈.  퇴근 뒤: 집에 닿은 사람과 하루치.
//  - 초마다 바뀌는 것은 <Live> 안의 글자와 숫자 드럼뿐이다.
import { useState, type CSSProperties, type ReactNode } from "react";
import { ChevronDown, RotateCcw, UtensilsCrossed } from "lucide-react";
import Slider from "@/components/calc/Slider";
import Reels from "@/components/motion/Reels";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import Figure from "@/components/stats/Figure";
import { readBack } from "@/lib/moneyWords";
import { calculatePeriodTotals, calculateSession, getKstDayRange, type PayProfile, type WorkSession } from "@/lib/workClock";
import { Live } from "./useClock";
import styles from "./work-clock.module.css";
import { withLunch, type StartChoice } from "./workClockExtras";

const PAY = {
  annual: { name: "연봉", min: 20_000_000, max: 150_000_000, step: 1_000_000, first: 48_000_000 },
  monthly: { name: "월급", min: 1_000_000, max: 12_000_000, step: 100_000, first: 4_000_000 },
  hourly: { name: "시급", min: 10_000, max: 60_000, step: 500, first: 12_000 },
} as const;
const won = (value: number) => Math.round(value).toLocaleString("ko-KR");
/** 긴 금액은 상자 안에 들어올 만큼 작게 */
const fit = (text: string): CSSProperties | undefined => (text.length > 7 ? { fontSize: `min(1em, ${(118 / text.length).toFixed(1)}vw)` } : undefined);

/** 회사에서 집까지의 하루 — 지난 만큼 걸어가 있고, 무급으로 쉰 시간은 길이 비어 있다 */
function DayRoad({ session, now, time, span }: { session: WorkSession; now: number; time: (at: number) => string; span: (ms: number) => string }) {
  const end = session.endAt ?? session.scheduledEndAt;
  const part = (at: number) => Math.min(1, Math.max(0, (at - session.startAt) / (end - session.startAt || 1)));
  const left = end - Math.max(now, session.startAt);
  return <div className={styles.day}>
    <div aria-hidden="true" className={styles.road} style={{ "--v": part(now).toFixed(4) } as CSSProperties}>
      <i>{session.breaks.filter((pause) => !pause.paid).map((pause) => <b key={pause.id} style={{ left: `${part(pause.startAt) * 100}%`, width: `${(part(pause.endAt ?? now) - part(pause.startAt)) * 100}%` }} />)}</i>
      <span><Figure className={styles.walker} /></span>
    </div>
    <p className={styles.roadEnds}><span>🏢 {time(session.startAt)}<span className="sr-only"> 출근</span></span><strong>{session.endAt !== null ? "오늘도 수고했어요" : left > 0 ? `퇴근까지 ${span(left + 59_999)}` : "퇴근 시간이 됐어요"}</strong><span>{time(end)}<span className="sr-only"> 퇴근</span> 🏠</span></p>
  </div>;
}

export interface ClockHeroProps {
  ready: boolean;
  status: string;
  profile: PayProfile;
  sessions: WorkSession[];
  active?: WorkSession;
  /** 화면 전체가 마지막으로 그려진 시각(1분 안) */
  now: number;
  hourlyGross: number;
  choices: StartChoice[];
  /** 방금 퇴근을 눌렀다 — 색종이 한 번 */
  cheer: boolean;
  /** 방문자가 무엇이든 한 번 눌렀다 */
  acted: boolean;
  notice: ReactNode;
  day: (at: number) => string;
  time: (at: number) => string;
  span: (ms: number, seconds?: boolean) => string;
  onPay: (next: Pick<PayProfile, "basis" | "amount">) => void;
  /** null 은 "지금" */
  onStart: (choice: StartChoice | null) => void;
  onLunch: () => void;
}

export default function ClockHero({ ready, status, profile, sessions, active, now, hourlyGross, choices, cheer, acted, notice, day, time, span, onPay, onStart, onLunch }: ClockHeroProps) {
  const [again, setAgain] = useState(false);
  const today = getKstDayRange(now);
  const finished = active ? undefined : sessions.filter((session) => session.endAt !== null && session.endAt > today.startAt && session.endAt <= today.endAt).pop();
  const shown = active ?? (again ? undefined : finished);
  const pay = PAY[profile.basis];
  const lunch = active && withLunch(active, now);
  const start = (choice: StartChoice | null) => { setAgain(false); onStart(choice); };

  return (
    <section className={styles.hero} aria-labelledby="earnings-title">
      <KeepPlace key={shown?.id ?? "begin"} on={acted || again} />
      <div className={styles.heroTop}><h2 id="earnings-title" className={styles.heroLabel}>오늘 내가 번 돈</h2><span className={styles.status}><span className={styles.statusDot} />{ready ? status : "준비 중"}</span></div>
      <Live on={!!active}>{(second) => {
        const total = calculatePeriodTotals(sessions, today.startAt, today.endAt, second);
        const net = ready ? won(total.net) : "0";
        return <>
          <div className={styles.heroValue} aria-live="off"><span style={fit(net)}><Reels text={net} /></span><small>원</small>{cheer && <Cheer after={650} reach={110} />}</div>
          <p className={styles.heroEstimate}>공제 후 환산액 · 급여 지급액과 다를 수 있어요</p>
          {shown && <>
            <DayRoad key={shown.id} session={shown} now={Math.min(second, shown.endAt ?? second)} time={time} span={span} />
            <dl className={styles.heroStats} aria-live="off">
              <div><dt>세전 환산</dt><dd>{won(total.gross)}원</dd></div>
              <div><dt>예상 세금·보험 공제</dt><dd>{won(total.deduction)}원</dd></div>
              <div><dt>유급으로 기록한 시간</dt><dd>{span(total.paidMs, true)}</dd></div>
            </dl>
            {active && active.startAt < today.startAt && <p className={styles.heroEstimate}>이번 근무 전체 {won(calculateSession(active, second).net)}원 · 공제율 {active.profile.deductionPercent}%</p>}
          </>}
        </>;
      }}</Live>

      {!shown && <div className={styles.begin}>
        <div className={styles.payLine}>
          <label>내 <span className={styles.basisPick}><select aria-label="급여 종류" value={profile.basis} disabled={!ready} onChange={(event) => { const basis = event.target.value as PayProfile["basis"]; onPay({ basis, amount: PAY[basis].first }); }}>{(["annual", "monthly", "hourly"] as const).map((basis) => <option key={basis} value={basis}>{PAY[basis].name}</option>)}</select><ChevronDown aria-hidden size={16} /></span></label>
          <strong aria-hidden="true">{readBack(profile.amount, "원") === "원" ? `${won(profile.amount)}원` : readBack(profile.amount, "원")}</strong>
        </div>
        <Slider label={`세전 ${pay.name}`} value={profile.amount} min={pay.min} max={pay.max} step={pay.step} text={`${won(profile.amount)}원`} onChange={(amount) => onPay({ basis: profile.basis, amount })} />
        <p className={styles.perMinute}>공제 후 1분에 <b>{won(hourlyGross * (1 - profile.deductionPercent / 100) / 60)}원</b>씩 쌓여요</p>
        <p id="clock-when" className={styles.beginAsk}>몇 시에 출근했나요?</p>
        <div role="group" aria-labelledby="clock-when" className={styles.beginChoices}>
          {(ready ? choices : []).map((choice) => <button key={choice.label} type="button" data-work-clock-action onClick={() => start(choice)}>{choice.label}</button>)}
          <button type="button" data-work-clock-action disabled={!ready} className={styles.beginNow} onClick={() => start(null)}>지금</button>
        </div>
      </div>}

      <div className={styles.shiftLine}>
        <span>{ready ? `${day(now)} · 한국시간` : "한국시간 기준"}</span>
        {lunch ? <button type="button" data-work-clock-action className={styles.heroButton} onClick={onLunch}><UtensilsCrossed aria-hidden size={15} /> 점심 12~1시 빼기</button>
          : finished && !again ? <button type="button" className={styles.heroButton} onClick={() => setAgain(true)}><RotateCcw aria-hidden size={15} /> 다시 출근하기</button>
          : <strong>{active ? `${readBack(active.profile.amount, "원") === "원" ? `${won(active.profile.amount)}원` : `${PAY[active.profile.basis].name} ${readBack(active.profile.amount, "원")}`} 기준` : choices.some((choice) => choice.done) ? "9~18시는 점심 1시간을 뺀 하루" : "나의 시간을 숫자로"}</strong>}
      </div>
      {notice}
    </section>
  );
}
