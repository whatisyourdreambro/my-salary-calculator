"use client";

// 공무원 월급 실수령액 계산기 — 입력·결과 클라이언트 (2026-09-27 신설, 운영자 승인 202종 동결 예외 1건).
// 엔진·데이터: src/lib/civilServantNetPay.ts · civilServantAllowances2026.ts (조문·확인일은 각 파일 머리 주석).
//
// ★ 광고 위 고정 높이 규칙 (2026-08-16 수익 급락 사건 · 결과 직하 광고):
//   CalcResultAd 위의 입력 카드·결과 카드는 직종(#general·#teacher·#police·#fire·#soldier)과 입력값에 관계없이
//   모든 폭에서 같은 높이여야 한다. 그래서
//   - 입력 행은 항상 같은 개수의 칸을 렌더하고(해당 없는 칸은 비활성 자리표시), 라벨은 한 줄 고정 높이(h-5, 말줄임)
//   - 컨트롤은 전부 h-11 고정, 결과 카드는 항상 8행(0원도 표시) · 행마다 고정 높이 · 줄바꿈 금지
//   - 해시 프리셋은 useEffect 에서 읽는다(useSearchParams 는 정적 렌더를 깨뜨림) — 서버 렌더 기본값은 9급 1호봉(골든 A)
//   - '어느 달'(2026-12-26)은 비어 있던 칸 하나를 바꾼 것이라 칸 수와 높이가 그대로다. 교원은 빈칸이 없고 병사는 정근수당과
//     명절휴가비가 없어 넣지 않는다. 기본값 '일반 달'은 종전 계산과 같다
//   새 행·문구를 광고 위에 추가하지 말 것. 설명·표·미리보기는 광고 아래에만 둔다.
//
// 바탕 봉급표의 해는 CIVIL_PAY_YEAR(2027 봉급표가 공포되어 들어오면 2027)이고, 그때 미리보기 상자는 2026년과의 비교로 바뀐다.

import LiveAnswer from "@/components/calc/LiveAnswer";
import Reels from "@/components/motion/Reels";
import { SplitBar } from "@/components/motion/Meter";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "@/components/AppLink";
import { CalcResultAd } from "@/components/AdPlacement";
import NumberInput from "@/components/NumberInput";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";
import {
  CIVIL_AMOUNT_INPUT_MAX,
  CIVIL_DEFAULT_INPUT,
  CIVIL_KINDS,
  CIVIL_KIND_PRESETS,
  CIVIL_PAY_YEAR,
  CIVIL_RANKS,
  CIVIL_YEARS_OPTIONS,
  civilHobongOptions,
  civilRulesOf,
  clampHobong,
  computeCivilNetPay,
  enlistedPayYear,
  hazardAllowance,
  previewCivilNetPay2027,
  type CivilHazard,
  type CivilKind,
  type CivilNetPayInput,
  type CivilPayMonth,
  type WithholdingPct,
} from "@/lib/civilServantNetPay";
import { CIVIL_PENSION_2026, CIVIL_OVERTIME_2026 } from "@/lib/civilServantAllowances2026";
import { ALLOWANCE_DECREE_2027 } from "@/lib/civilServantAllowances2027";
import { RAISE_2027_BUDGET } from "@/lib/civilServantPay";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import CivilPayHandoffDialog from "@/components/CivilPayHandoffDialog";
import { civilPaySelectionInput, consumeCivilPayHandoff, isCivilPayResultReady, type CivilPaySelection } from "@/lib/civilPayHandoff";
import { trackCivilPayHandoff } from "@/lib/civilPayHandoffTracking";

const fmt = (n: number) => (Number.isFinite(n) ? Math.round(n) : 0).toLocaleString("ko-KR");
const won = (n: number) => `${fmt(n)}원`;
const RAISE_LABEL = `${(RAISE_2027_BUDGET * 100).toFixed(1)}%`;
/** 요율 표기 — 부동소수 꼬리 제거 (소수 셋째 자리까지) */
const RATE_TEXT = (rate: number) => `${Number((rate * 100).toFixed(3))}%`;

const HOURS_OPTIONS = Array.from({ length: 121 }, (_, i) => i);
const COUNT_OPTIONS = Array.from({ length: 7 }, (_, i) => i);
/** 바탕 해의 수당 값과 보험료율 */
const RULES = civilRulesOf(CIVIL_PAY_YEAR);
const RATES = CIVIL_PAY_YEAR === 2027 ? INSURANCE_RATES_2027 : INSURANCE_RATES_2026;
const HAZARD_OPTIONS: ReadonlyArray<{ value: CivilHazard; label: string }> = [
  { value: "none", label: "없음" },
  { value: "gap", label: `갑종 ${hazardAllowance("police", "gap", RULES) / 10000}만` },
  { value: "gapPlus", label: `갑종+가산금 ${hazardAllowance("police", "gapPlus", RULES) / 10000}만` },
];
const MONTH_OPTIONS: ReadonlyArray<{ value: CivilPayMonth; label: string }> = [
  { value: "regular", label: "일반 달" },
  { value: "january", label: "1월(정근수당)" },
  { value: "february", label: "2월(명절휴가비)" },
];
/** '월 실수령액' · '1월 실수령액' · '2월 실수령액' */
const MONTH_WORD: Readonly<Record<CivilPayMonth, string>> = { regular: "월", january: "1월", february: "2월" };

const KIND_HASHES: Record<string, CivilKind> = {
  "#general": "general",
  "#teacher": "teacher",
  "#police": "police",
  "#fire": "fire",
  "#soldier": "soldier",
};

// 모든 컨트롤(select·토글 버튼)이 같은 크기 클래스를 쓴다 — 높이 h-11 고정, 한 줄 말줄임
const CONTROL_SIZE = "h-11 w-full min-w-0 truncate whitespace-nowrap rounded-xl border px-2 sm:px-3 text-sm font-bold";
const CONTROL = `${CONTROL_SIZE} border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 text-navy dark:text-canvas-50 focus:outline-none focus:ring-2 focus:ring-electric disabled:bg-canvas-50 disabled:text-faint-blue dark:disabled:bg-canvas-800`;
const LABEL = "block h-5 truncate whitespace-nowrap text-[11px] sm:text-xs font-bold leading-5 text-faint-blue";

function Slot({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="min-w-0" data-civ-slot="">
      {htmlFor ? (
        <label htmlFor={htmlFor} className={LABEL}>
          {label}
        </label>
      ) : (
        <span className={LABEL}>{label}</span>
      )}
      <div className="mt-1 h-11">{children}</div>
    </div>
  );
}

function EmptySlot({ id }: { id: string }) {
  return (
    <Slot label="추가 항목 없음" htmlFor={id}>
      <select id={id} disabled className={CONTROL} value="-" onChange={() => undefined}>
        <option value="-">–</option>
      </select>
    </Slot>
  );
}

function Toggle({ id, pressed, disabled, onClick, children }: { id: string; pressed: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      id={id}
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`${CONTROL_SIZE} transition-colors disabled:border-canvas-200 disabled:bg-canvas-50 disabled:text-faint-blue dark:disabled:border-canvas-700 dark:disabled:bg-canvas-800 ${
        pressed ? "border-electric bg-electric text-white" : "border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 text-navy dark:text-canvas-50"
      }`}
    >
      {children}
    </button>
  );
}

function ResultRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex h-8 items-center justify-between gap-3 overflow-hidden whitespace-nowrap text-sm" data-civ-result-row="">
      <dt className="min-w-0 truncate text-muted-blue dark:text-canvas-300">{label}</dt>
      <dd className={`shrink-0 tabular-nums ${strong ? "font-black text-navy dark:text-canvas-50" : "font-bold text-navy dark:text-canvas-100"}`}>{value}</dd>
    </div>
  );
}

export default function CivilNetPayClient({ initialKind = "general" }: { initialKind?: CivilKind }) {
  const [input, setInput] = useState<CivilNetPayInput>(() =>
    initialKind === "general" ? CIVIL_DEFAULT_INPUT : { ...CIVIL_DEFAULT_INPUT, ...CIVIL_KIND_PRESETS[initialKind] }
  );
  const [chosenMonth, setMonth] = useState<CivilPayMonth>("regular");
  const [baseDraft, setBaseDraft] = useState("");
  const [otherTaxDraft, setOtherTaxDraft] = useState("");
  const [otherNonTaxDraft, setOtherNonTaxDraft] = useState("");
  const [bonusDraft, setBonusDraft] = useState("");
  const [handoff, setHandoff] = useState<CivilPaySelection | null>(null);
  const [handoffDialogOpen, setHandoffDialogOpen] = useState(false);
  const [handoffError, setHandoffError] = useState(false);
  const handoffConsumed = useRef(false);

  // 해시 프리셋 (#teacher 등) — 마운트 후에만 읽는다. 서버 렌더·첫 하이드레이션은 항상 기본값.
  useEffect(() => {
    const apply = () => {
      const kind = KIND_HASHES[window.location.hash];
      if (kind) {
        setHandoff(null);
        setHandoffDialogOpen(false);
        setInput((prev) => ({ ...prev, ...CIVIL_KIND_PRESETS[kind] }));
      }
    };
    if (!handoffConsumed.current) {
      handoffConsumed.current = true;
      try {
        const saved = consumeCivilPayHandoff(window.sessionStorage);
        if (saved.status === "accepted") {
          const selectionInput = civilPaySelectionInput(saved.selection)!;
          setInput({ ...CIVIL_DEFAULT_INPUT, ...CIVIL_KIND_PRESETS[selectionInput.kind], ...selectionInput });
          setHandoff(saved.selection);
          setHandoffDialogOpen(true);
          trackCivilPayHandoff("accepted", saved.selection.occupation);
        } else {
          if (saved.status === "rejected") {
            setHandoffError(true);
            trackCivilPayHandoff("rejected", undefined, saved.reason);
          }
          apply();
        }
      } catch {
        setHandoffError(true);
        trackCivilPayHandoff("rejected", undefined, "storage_unavailable");
        apply();
      }
    }
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const toAmount = (draft: string) => {
    const n = Number(draft.replace(/[^0-9]/g, ""));
    return Number.isFinite(n) ? Math.min(n, CIVIL_AMOUNT_INPUT_MAX) : 0;
  };
  const effective: CivilNetPayInput = useMemo(
    () => ({
      ...input,
      baseIncomeOverride: toAmount(baseDraft) > 0 ? toAmount(baseDraft) : null,
      otherTaxableMonthly: toAmount(otherTaxDraft),
      otherNonTaxableMonthly: toAmount(otherNonTaxDraft),
      annualPerformanceBonus: toAmount(bonusDraft),
    }),
    [input, baseDraft, otherTaxDraft, otherNonTaxDraft, bonusDraft]
  );
  const kind = input.kind;
  const soldier = kind === "soldier";
  // 고르는 칸이 없는 직종(교원·병사)은 늘 일반 달이다
  const month: CivilPayMonth = soldier || kind === "teacher" ? "regular" : chosenMonth;
  const monthWord = MONTH_WORD[month];

  const r = useMemo(() => computeCivilNetPay(effective, { year: CIVIL_PAY_YEAR, month }), [effective, month]);
  // 다른 해와 견줄 때는 기준소득월액을 늘 추정한다 — 직접 입력했을 때도 이쪽을 같은 추정 기준으로 놓고 비교한다.
  const estimated = useMemo(
    () => (effective.baseIncomeOverride ? computeCivilNetPay({ ...effective, baseIncomeOverride: null }, { year: CIVIL_PAY_YEAR, month }) : r),
    [effective, month, r]
  );
  // 봉급표가 공포되기 전에는 2027년 미리보기, 공포된 뒤에는 2026년 금액과 비교
  const p27 = useMemo(() => previewCivilNetPay2027(effective, month), [effective, month]);
  const diff27 = p27 ? p27.net - estimated.net : 0;
  const r26 = useMemo(
    () => (CIVIL_PAY_YEAR === 2027 && !soldier ? computeCivilNetPay({ ...effective, baseIncomeOverride: null }, { year: 2026, month }) : null),
    [effective, month, soldier]
  );

  const ranks = CIVIL_RANKS[kind];
  const hobongs = civilHobongOptions(kind, input.rank);
  const inputsOk = Boolean(CIVIL_RANKS[kind]?.[input.rank]) && (soldier || hobongs.includes(input.hobong));
  const measurement = useCalculatorMeasurement({
    calcType: "civil_servant_net_pay",
    valid: isCivilPayResultReady(Boolean(handoff), inputsOk, r),
    // React 메모리 안의 비교 키일 뿐 — 금액·직종은 분석 이벤트로 보내지 않는다(훅이 전송하지 않음).
    resultKey: `${kind}:${input.rank}:${input.hobong}:${r.net}`,
  });

  const update = (patch: Partial<CivilNetPayInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const chooseKind = (next: CivilKind) => {
    if (next === kind) return;
    // Deliberately choosing another occupation abandons the imported-table flow.
    setHandoff(null);
    setHandoffDialogOpen(false);
    setMonth("regular");
    setInput((prev) => ({ ...prev, ...CIVIL_KIND_PRESETS[next] }));
  };
  const chooseRank = (rank: number) => setInput((prev) => ({ ...prev, rank, hobong: clampHobong(prev.kind, rank, prev.hobong) }));

  const yearsLabel = CIVIL_YEARS_OPTIONS.find((o) => o.value === input.yearsOfService)?.label ?? "";
  const caption = soldier
    ? // 병 봉급표(별표 13)가 다른 표보다 늦게 들어오면 어느 해 금액인지 밝힌다
      enlistedPayYear(CIVIL_PAY_YEAR) === CIVIL_PAY_YEAR
      ? `${r.rankLabel} · 월 실수령액 (봉급 전액 비과세)`
      : `${r.rankLabel} · 2026년 봉급 (전액 비과세)`
    : `${r.rankLabel} ${input.hobong}호봉 · 재직 ${yearsLabel} · ${monthWord} 실수령액`;

  const hoursSelect = (id: string) => (
    <Slot label="시간외근무(월)" htmlFor={id}>
      <select id={id} className={CONTROL} value={input.overtimeHours} onChange={(e) => update({ overtimeHours: Number(e.target.value) })}>
        {HOURS_OPTIONS.map((h) => (
          <option key={h} value={h}>
            {h}시간{h === CIVIL_OVERTIME_2026.flatHours ? " (정액분)" : ""}
          </option>
        ))}
      </select>
    </Slot>
  );

  const monthSelect = (
    <Slot label="어느 달" htmlFor="civ-month">
      <select id="civ-month" className={CONTROL} value={month} onChange={(e) => setMonth(e.target.value as CivilPayMonth)}>
        {MONTH_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Slot>
  );

  let optionSlots: ReactNode;
  if (kind === "general") {
    optionSlots = (
      <>
        {hoursSelect("civ-hours")}
        {monthSelect}
        <EmptySlot id="civ-opt3" />
      </>
    );
  } else if (kind === "teacher") {
    optionSlots = (
      <>
        <Slot label="담임(학급담당)">
          <Toggle id="civ-homeroom" pressed={input.homeroom} onClick={() => update({ homeroom: !input.homeroom })}>
            {input.homeroom ? "담임 ✓" : "담임 아님"}
          </Toggle>
        </Slot>
        <Slot label="보직교사">
          <Toggle id="civ-head" pressed={input.headTeacher} onClick={() => update({ headTeacher: !input.headTeacher })}>
            {input.headTeacher ? "보직 ✓" : "보직 아님"}
          </Toggle>
        </Slot>
        {hoursSelect("civ-hours")}
      </>
    );
  } else if (kind === "police" || kind === "fire") {
    optionSlots = (
      <>
        <Slot label="위험근무수당" htmlFor="civ-hazard">
          <select id="civ-hazard" className={CONTROL} value={input.hazard} onChange={(e) => update({ hazard: e.target.value as CivilHazard })}>
            {HAZARD_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Slot>
        {hoursSelect("civ-hours")}
        {monthSelect}
      </>
    );
  } else {
    optionSlots = (
      <>
        <EmptySlot id="civ-opt1" />
        <EmptySlot id="civ-opt2" />
        <EmptySlot id="civ-opt3" />
      </>
    );
  }

  const annualNote = soldier
    ? "병 봉급은 소득세법상 비과세이고 공무원연금 기여금·건강보험료가 없어 봉급이 그대로 실수령액입니다."
    : "설·추석 달과 1월·7월에는 명절휴가비·정근수당이 더해지고, 그 달 소득세도 늘어납니다.";

  return (
    <>
      <CivilPayHandoffDialog open={handoffDialogOpen && Boolean(handoff)}
        payYear={CIVIL_PAY_YEAR}
        selectionLabel={`${CIVIL_PAY_YEAR}년 ${r.rankLabel} ${input.hobong}호봉`}
        assumptions={[
          `재직 ${yearsLabel} · 위험근무수당 ${HAZARD_OPTIONS.find(option => option.value === input.hazard)?.label ?? "없음"} · 시간외근무 월 ${input.overtimeHours}시간`,
          `배우자 ${input.spouse ? "있음" : "없음"} · 자녀 ${input.children}명(8~20세 ${input.children8to20}명) · 기타 부양가족 ${input.otherDependents}명`,
          `기준소득월액 ${effective.baseIncomeOverride ? `${won(effective.baseIncomeOverride)} 직접 입력` : `${CIVIL_PAY_YEAR}년 보수로 추정`} · 원천징수 ${input.withholdingPct}%`,
          `기타 과세 수당 월 ${won(effective.otherTaxableMonthly)} · 기타 비과세 월 ${won(effective.otherNonTaxableMonthly)} · 성과상여금 연 ${won(effective.annualPerformanceBonus ?? 0)}`,
        ]}
        onConfirm={event => {
          if (!event.nativeEvent.isTrusted || !handoff) return;
          trackCivilPayHandoff("confirmed", handoff.occupation);
          measurement.interact(event);
          setHandoff(null);
          setHandoffDialogOpen(false);
          document.querySelector<HTMLElement>('[data-civ-block="result"]')?.focus();
        }}
        onEdit={() => {
          setHandoffDialogOpen(false);
          document.getElementById("civ-years")?.focus();
        }} />
    <div className="space-y-5 mb-10">
      {/* (1) 입력 카드 — 모든 직종에서 같은 행·칸 수 (광고 위 고정 높이) */}
      <div
        {...measurement.inputProps}
        data-civ-block="input"
        className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-4 sm:p-6"
      >
        <div data-civ-row="kind">
          <span className={LABEL}>직종</span>
          <div className="mt-1 grid h-11 grid-cols-5 gap-1 sm:gap-2" role="group" aria-label="직종">
            {CIVIL_KINDS.map((k) => (
              <Toggle key={k.kind} id={`civ-kind-${k.kind}`} pressed={kind === k.kind} onClick={() => chooseKind(k.kind)}>
                {k.label}
              </Toggle>
            ))}
          </div>
        </div>

        <div data-civ-row="grade" className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <Slot label="계급" htmlFor="civ-rank">
            <select id="civ-rank" className={CONTROL} value={input.rank} disabled={ranks.length === 1} onChange={(e) => chooseRank(Number(e.target.value))}>
              {ranks.map((label, i) => (
                <option key={label} value={i}>
                  {label}
                </option>
              ))}
            </select>
          </Slot>
          <Slot label="호봉" htmlFor="civ-hobong">
            <select id="civ-hobong" className={CONTROL} value={soldier ? "-" : input.hobong} disabled={soldier} onChange={(e) => update({ hobong: Number(e.target.value) })}>
              {soldier ? (
                <option value="-">–</option>
              ) : (
                hobongs.map((h) => (
                  <option key={h} value={h}>
                    {h}호봉
                  </option>
                ))
              )}
            </select>
          </Slot>
          <Slot label="재직 연수" htmlFor="civ-years">
            <select id="civ-years" className={CONTROL} value={input.yearsOfService} disabled={soldier} onChange={(e) => update({ yearsOfService: Number(e.target.value) })}>
              {CIVIL_YEARS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Slot>
        </div>

        <div data-civ-row="family" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          <Slot label="배우자">
            <Toggle id="civ-spouse" pressed={input.spouse && !soldier} disabled={soldier} onClick={() => update({ spouse: !input.spouse })}>
              {input.spouse ? "배우자 있음" : "배우자 없음"}
            </Toggle>
          </Slot>
          <Slot label="자녀 수" htmlFor="civ-children">
            <select
              id="civ-children"
              className={CONTROL}
              value={input.children}
              disabled={soldier}
              onChange={(e) => {
                const children = Number(e.target.value);
                update({ children, children8to20: Math.min(input.children8to20, children) });
              }}
            >
              {COUNT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}명
                </option>
              ))}
            </select>
          </Slot>
          <Slot label="그중 8~20세 자녀" htmlFor="civ-children-8-20">
            <select
              id="civ-children-8-20"
              className={CONTROL}
              value={input.children8to20}
              disabled={soldier}
              onChange={(e) => update({ children8to20: Math.min(Number(e.target.value), input.children) })}
            >
              {COUNT_OPTIONS.map((n) => (
                <option key={n} value={n} disabled={n > input.children}>
                  {n}명
                </option>
              ))}
            </select>
          </Slot>
          <Slot label="기타 부양가족" htmlFor="civ-others">
            <select id="civ-others" className={CONTROL} value={input.otherDependents} disabled={soldier} onChange={(e) => update({ otherDependents: Number(e.target.value) })}>
              {COUNT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}명
                </option>
              ))}
            </select>
          </Slot>
        </div>

        <div data-civ-row="options" className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          {optionSlots}
        </div>
      </div>

      {!handoff && <LiveAnswer to="civ-net" label="월 실수령" text={won(r.net)} />}
      {/* (2) 결과 카드 — 항상 8행, 0원도 표시 (광고 위 고정 높이) */}
      <div
        ref={measurement.resultRef}
        data-civ-block="result"
        tabIndex={-1}
        className="rounded-2xl overflow-hidden border border-canvas-200 dark:border-canvas-800"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="px-5 sm:px-8 pt-3 pb-3" style={{ background: "linear-gradient(135deg, #0145F2 0%, #0D5BFF 100%)" }}>
          <p className="h-5 overflow-hidden text-ellipsis whitespace-nowrap text-xs font-bold leading-5" style={{ color: "rgba(255,255,255,0.9)" }} data-civ-result-row="">
            {handoff ? `${CIVIL_PAY_YEAR}년 ${r.rankLabel} ${input.hobong}호봉 · 급여 가정 확인 필요` : caption}
          </p>
          <div id="civ-net" className="mt-1 h-12 scroll-mt-44 overflow-hidden whitespace-nowrap text-3xl font-black leading-[48px] tracking-tight text-white tabular-nums sm:text-5xl" style={{ letterSpacing: "-0.03em" }}>
            {handoff ? <button type="button" className="h-11 text-xl font-black underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white" onClick={() => setHandoffDialogOpen(true)}>급여 가정 확인</button> : <Reels text={won(r.net)} />}
          </div>
        </div>
        <div className="bg-white px-5 pt-3 dark:bg-canvas-900 sm:px-8">
          <SplitBar pour className="!h-2" parts={[{ label: "실수령", value: r.net, color: "var(--pay-net)" }, { label: "공무원연금 기여금", value: r.contribution, color: "var(--pay-pension)" }, { label: "건강·장기요양보험", value: r.health + r.longTermCare, color: "var(--pay-health)" }, { label: "소득세·지방소득세", value: r.incomeTax + r.localIncomeTax, color: "var(--pay-tax)" }]} />
        </div>
        <dl className="bg-white dark:bg-canvas-900 px-5 sm:px-8 pt-1 pb-3">
          <ResultRow label="세전 월 지급액" value={won(r.grossMonthly)} strong />
          <ResultRow label="공제 합계" value={`−${won(r.deductions)}`} strong />
          <ResultRow label="봉급" value={won(r.pay)} />
          <ResultRow label="수당 합계 (정액급식비 포함)" value={won(r.allowanceTotal)} />
          <ResultRow label="공무원연금 기여금" value={won(r.contribution)} />
          <ResultRow label="건강·장기요양보험" value={won(r.health + r.longTermCare)} />
          <ResultRow label="소득세·지방소득세" value={won(r.incomeTax + r.localIncomeTax)} />
        </dl>
      </div>

      {/* (3) 결과 직하 광고 */}
      <CalcResultAd />

      {/* ── 이하 광고 아래 — 높이가 바뀌어도 되는 영역 ── */}
      {handoffError && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">봉급표 조건이 만료되었거나 불러올 수 없습니다. 계급과 호봉을 직접 선택해 주세요.</p>}
      <section className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 sm:p-6">
        <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">{`수당 상세 (${month === "regular" ? "일반 달, 월" : monthWord})`}</h2>
        <div className="overflow-x-auto">
          <table className="ms-tight-table w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-canvas-200 dark:border-canvas-700 text-left text-xs text-faint-blue">
                <th scope="col" className="py-2 pr-2 font-bold">항목</th>
                <th scope="col" className="py-2 pr-2 text-right font-bold">금액</th>
                <th scope="col" className="py-2 pr-2 font-bold">과세 여부</th>
                <th scope="col" className="py-2 font-bold">근거 조문</th>
              </tr>
            </thead>
            <tbody>
              {r.items.map((item) => (
                <tr key={item.key} className="border-b border-canvas-100 dark:border-canvas-800">
                  <td className="py-2 pr-2 font-bold text-navy dark:text-canvas-50">{item.label}</td>
                  <td className="py-2 pr-2 text-right tabular-nums text-navy dark:text-canvas-100">{won(item.amount)}</td>
                  <td className={`py-2 pr-2 ${item.tax === "비과세" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-blue dark:text-canvas-300"}`}>{item.tax}</td>
                  <td className="py-2 text-xs text-muted-blue dark:text-canvas-300">{item.basis}</td>
                </tr>
              ))}
              <tr>
                <td className="py-2 pr-2 font-black text-navy dark:text-canvas-50">세전 월 지급액</td>
                <td className="py-2 pr-2 text-right font-black tabular-nums text-electric">{won(r.grossMonthly)}</td>
                <td className="py-2 pr-2 text-xs text-muted-blue dark:text-canvas-300" colSpan={2}>
                  과세 월급여 {won(r.monthlyTaxablePay)} · 비과세 {won(r.nonTaxable)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        {month === "january" && (
          <p className="mt-3 text-xs leading-relaxed text-muted-blue dark:text-canvas-300">
            1월 금액에는 시간외근무수당이 없습니다. 12월에 일한 몫은 12월 31일까지 나오기 때문입니다.
          </p>
        )}
        {!soldier && (
          <>
          <div {...measurement.inputProps} className="mt-4">
            <label htmlFor="civ-pension-status" className="block text-sm font-bold text-navy dark:text-canvas-50">공무원연금 기여금 납부 상태</label>
            <select id="civ-pension-status" className={`${CONTROL} mt-2`}
              aria-describedby="civ-pension-status-help"
              value={input.pensionContributionStatus === "completed" ? "completed" : "paying"}
              onChange={(e) => update({ pensionContributionStatus: e.target.value === "completed" ? "completed" : "paying" })}>
              <option value="paying">납부 중 / 미확인 (기본)</option>
              <option value="completed">공단에서 납부완료 확인</option>
            </select>
            <p id="civ-pension-status-help" className="mt-2 text-xs leading-relaxed text-muted-blue dark:text-canvas-300">
              공무원연금공단에서 기여금 납부완료를 확인한 경우에만 선택하세요. 납부상한은 가입 이력에 따라 33~36년이며,
              재직 연수만으로 판정할 수 없습니다. 직종을 바꾸면 납부 중으로 돌아갑니다. 이 선택은 정근수당·건강보험 계산에는 영향을 주지 않습니다.
            </p>
          </div>
          <dl className="mt-4 grid gap-1 text-xs text-muted-blue dark:text-canvas-300 sm:grid-cols-2">
            <div>
              <dt className="inline font-bold">기준소득월액{r.baseIncomeEstimated ? " (추정)" : " (직접 입력)"}: </dt>
              <dd className="inline tabular-nums">{won(r.baseIncome)}</dd>
            </div>
            <div>
              <dt className="inline font-bold">기여금: </dt>
              <dd className="inline tabular-nums">
                {input.pensionContributionStatus === "completed"
                  ? "공단 납부완료 확인 선택 · 기여금 0원"
                  : <>min(기준소득월액, {won(CIVIL_PENSION_2026.cap)}) × 9% = {won(r.contribution)}</>}
              </dd>
            </div>
            <div>
              <dt className="inline font-bold">건강보험 / 장기요양: </dt>
              <dd className="inline tabular-nums">
                {won(r.health)} / {won(r.longTermCare)}
              </dd>
            </div>
            <div>
              <dt className="inline font-bold">소득세 / 지방소득세: </dt>
              <dd className="inline tabular-nums">
                {won(r.incomeTax)} / {won(r.localIncomeTax)} (원천징수 {effective.withholdingPct}%)
              </dd>
            </div>
            {r.overtime > 0 && (
              <div className="sm:col-span-2">
                <dt className="inline font-bold">시간외근무수당: </dt>
                <dd className="inline tabular-nums">
                  1시간 {won(r.overtimeHourly)} (기준 {r.overtimeBaseHobong}호봉) × {input.overtimeHours}시간 = {won(r.overtime)}
                </dd>
              </div>
            )}
          </dl>
          </>
        )}
      </section>

      <section className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 sm:p-6">
        <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">연간 요약 (세전)</h2>
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-blue dark:text-canvas-300">월 지급액 × 12개월</dt>
            <dd className="font-bold tabular-nums text-navy dark:text-canvas-50">{won(r.annual.monthly12)}</dd>
          </div>
          {!soldier && (
            <>
              <div className="flex justify-between gap-3">
                <dt className="break-keep text-muted-blue dark:text-canvas-300">명절휴가비 (설·추석, 봉급의 60% × 2회)</dt>
                <dd className="whitespace-nowrap font-bold tabular-nums text-navy dark:text-canvas-50">{won(r.annual.holidayBonusTotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="break-keep text-muted-blue dark:text-canvas-300">
                  정근수당 (1월·7월, 봉급의 {r.jeonggeunPct}% × 2회)
                </dt>
                <dd className="whitespace-nowrap font-bold tabular-nums text-navy dark:text-canvas-50">{won(r.annual.jeonggeunTotal)}</dd>
              </div>
              {r.annual.performanceBonus > 0 && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-blue dark:text-canvas-300">성과상여금 (입력값)</dt>
                  <dd className="font-bold tabular-nums text-navy dark:text-canvas-50">{won(r.annual.performanceBonus)}</dd>
                </div>
              )}
            </>
          )}
          <div className="flex justify-between gap-3 border-t border-canvas-200 dark:border-canvas-700 pt-2">
            <dt className="font-black text-navy dark:text-canvas-50">연간 세전 합계</dt>
            <dd className="font-black tabular-nums text-electric">{won(r.annual.annualGrossWithBonus)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-muted-blue dark:text-canvas-300">{annualNote}</p>
      </section>

      {p27 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6 dark:border-amber-900 dark:bg-amber-950/40">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50">2027 미리보기 (확정 아님)</h2>
          <p className="mt-1 text-xs font-bold text-amber-800 dark:text-amber-300">
            예산 {RAISE_LABEL} · 저연차 추가인상 미반영
          </p>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-blue dark:text-canvas-300">2027 예상 봉급 ({RAISE_LABEL} 단순 적용)</dt>
              <dd className="font-bold tabular-nums text-navy dark:text-canvas-50">{won(p27.pay)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-blue dark:text-canvas-300">{`예상 세전 ${monthWord} 지급액`}</dt>
              <dd className="font-bold tabular-nums text-navy dark:text-canvas-50">{won(p27.grossMonthly)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-blue dark:text-canvas-300">{`예상 ${monthWord} 실수령액`}</dt>
              <dd className="font-black tabular-nums text-electric">{won(p27.net)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-blue dark:text-canvas-300">{r.baseIncomeEstimated ? "2026 대비" : "2026 추정 대비"}</dt>
              <dd className="font-bold tabular-nums text-navy dark:text-canvas-50">
                {diff27 >= 0 ? "+" : "−"}
                {won(Math.abs(diff27))}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted-blue dark:text-canvas-300">
            봉급(과 시간외 기준호봉 봉급)에만 인상률을 적용한 시나리오입니다. 수당·간이세액표·기여금 상한은 2026년 값 그대로,
            건강보험 요율은 2027년 동결 결정을 반영했습니다. 확정 여부는{" "}
            <Link href="/civil-servant-pay-2027" className="font-bold text-electric hover:underline">
              2027 공무원 봉급표
            </Link>
            에서 확인하세요.
          </p>
        </section>
      )}

      {r26 && (
        <section className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 sm:p-6">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50">2026년보다 얼마 늘었나</h2>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-blue dark:text-canvas-300">2026년 봉급</dt>
              <dd className="font-bold tabular-nums text-navy dark:text-canvas-50">{won(r26.pay)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-blue dark:text-canvas-300">{`2026년 ${monthWord} 실수령액`}</dt>
              <dd className="font-bold tabular-nums text-navy dark:text-canvas-50">{won(r26.net)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-blue dark:text-canvas-300">2027년에 늘어난 실수령액</dt>
              <dd className="font-black tabular-nums text-electric">
                {estimated.net >= r26.net ? "+" : "−"}
                {won(Math.abs(estimated.net - r26.net))}
              </dd>
            </div>
          </dl>
        </section>
      )}

      <details {...measurement.inputProps} className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 sm:p-6 group">
        <summary className="cursor-pointer break-keep font-black text-navy dark:text-canvas-50">고급 설정 — 기준소득월액·기타 수당·원천징수 비율·성과상여금</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="civ-base" className="text-xs font-bold text-faint-blue">
              기준소득월액 직접 입력 (공단 통보액, 비우면 추정)
            </label>
            <NumberInput
              id="civ-base"
              type="text"
              inputMode="numeric"
              value={baseDraft}
              onChange={(e) => setBaseDraft(e.target.value)}
              placeholder={fmt(estimated.baseIncome)}
              className="mt-1 h-11 w-full rounded-xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 px-3 text-base font-bold text-navy dark:text-canvas-50"
            />
          </div>
          <div>
            <label htmlFor="civ-withholding" className="text-xs font-bold text-faint-blue">
              원천징수 비율 (근로자 선택)
            </label>
            <select
              id="civ-withholding"
              className="mt-1 h-11 w-full rounded-xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 px-3 text-base font-bold text-navy dark:text-canvas-50"
              value={input.withholdingPct}
              onChange={(e) => update({ withholdingPct: Number(e.target.value) as WithholdingPct })}
            >
              <option value={80}>80%</option>
              <option value={100}>100% (기본)</option>
              <option value={120}>120%</option>
            </select>
          </div>
          <div>
            <label htmlFor="civ-other-tax" className="text-xs font-bold text-faint-blue">
              기타 과세 수당 (월, 원)
            </label>
            <NumberInput
              id="civ-other-tax"
              type="text"
              inputMode="numeric"
              value={otherTaxDraft}
              onChange={(e) => setOtherTaxDraft(e.target.value)}
              placeholder="0"
              className="mt-1 h-11 w-full rounded-xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 px-3 text-base font-bold text-navy dark:text-canvas-50"
            />
          </div>
          <div>
            <label htmlFor="civ-other-nontax" className="text-xs font-bold text-faint-blue">
              기타 비과세 수당 (월, 원)
            </label>
            <NumberInput
              id="civ-other-nontax"
              type="text"
              inputMode="numeric"
              value={otherNonTaxDraft}
              onChange={(e) => setOtherNonTaxDraft(e.target.value)}
              placeholder="0"
              className="mt-1 h-11 w-full rounded-xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 px-3 text-base font-bold text-navy dark:text-canvas-50"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="civ-bonus" className="text-xs font-bold text-faint-blue">
              성과상여금 연액 (원, 연간 요약에만 더함)
            </label>
            <NumberInput
              id="civ-bonus"
              type="text"
              inputMode="numeric"
              value={bonusDraft}
              onChange={(e) => setBonusDraft(e.target.value)}
              placeholder="0"
              className="mt-1 h-11 w-full rounded-xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 px-3 text-base font-bold text-navy dark:text-canvas-50"
            />
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-blue dark:text-canvas-300">
          금액 입력은 월 1억원까지 반영합니다. 기준소득월액을 입력하면 공무원연금 기여금과 건강보험료 계산에 그 값을 씁니다.
        </p>
      </details>

      <section className="rounded-2xl bg-canvas-50 dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 sm:p-6">
        <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">산식·출처</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-muted-blue dark:text-canvas-300">
          <li>봉급: {CIVIL_PAY_YEAR === 2027 ? "공포된 2027년 봉급표" : "인사혁신처 2026년 공무원 봉급표"}(공무원보수규정 별표 3·10·11), 병 봉급 별표 13.</li>
          <li>
            수당: 공무원수당 등에 관한 규정({ALLOWANCE_DECREE_2027?.basis ?? "대통령령 제36728호"}) — 정액급식비 월 16만원(제18조), 직급보조비(별표 15),
            가족수당(제10조·별표 5, 자녀를 제외한 부양가족 4명 이내), 정근수당·가산금(별표 2), 명절휴가비 60%(제18조의3), 교직수당(별표 11),
            위험근무수당(별표 8·9), 시간외근무수당 = 기준호봉 봉급 × {RULES.overtimeRateBase === RULES.overtimeRateLow ? "60%" : "55%(8급 이하 60%)"} ÷ 209 × 150%(제15조·별표 12). 일반직 기본 10시간은
            월 15일 이상 출근 시 지급되는 정액분(인사혁신처 공무원보수 등의 업무지침).
          </li>
          <li>
            공무원연금 기여금: 기준소득월액 × 9%, 상한 {won(CIVIL_PENSION_2026.cap)} = 공무원 전체 평균 {won(CIVIL_PENSION_2026.avgBaseIncome)}(인사혁신처 고시
            2026-04-30) × 160%(공무원연금법 제67조). 납부상한은 가입 이력에 따라 33~36년이며, 공단에서 납부완료를 확인한 경우만 기여금을 0원으로 계산합니다.{" "}
            <a href="https://www.geps.or.kr/pensionInfo_information_card_pay" target="_blank" rel="noopener noreferrer" className="text-electric underline">공무원연금공단 기여금 안내</a>.
            기준소득월액 추정 = (연간 세전 − 비과세) ÷ 12 — 실제 값은 전년도 과세소득
            기준으로 매년 5월 정해집니다.
          </li>
          <li>
            건강보험·장기요양: 기준소득월액(추정)을 보수월액으로 보고 직장가입자 요율(건강보험 {RATE_TEXT(RATES.HEALTH_INSURANCE)}, 장기요양 = 건강보험료의{" "}
            {RATE_TEXT(RATES.LONG_TERM_CARE_RATIO)}) 적용. 공무원은 고용보험 적용 제외.
          </li>
          <li>
            소득세: 근로소득 간이세액표(소득세법 시행령 별표 2) — 공제대상가족 = 본인 + 배우자 + 자녀 + 기타 부양가족(소득요건 충족 가정), 8~20세 자녀 공제
            반영. 지방소득세 = 소득세의 10%. 정액급식비는 식사대 비과세(소득세법 제12조제3호러목, 월 20만원 이하).
          </li>
          <li>
            가족수당은 입력한 가족이 지급요건을 충족한다고 가정합니다. 자녀 수가 늘어도 배우자·기타 부양가족의 한도는 줄지 않습니다.
            성년 자녀 제외 후의 출생순위·부부 중복지급 등 개별 자격은 별도로 확인해야 합니다.{" "}
            <a href="https://law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&amp;lspttninfSeq=57447" target="_blank" rel="noopener noreferrer" className="text-electric underline">가족수당 규정 제10조</a>.
          </li>
          <li>{`${month === "regular" ? "일반 달" : monthWord} 기준 추정치입니다. 실제 급여명세서와는 기준소득월액·건강보험 정산·기타 수당에 따라 차이가 날 수 있습니다.`}</li>
        </ul>
      </section>

      <nav aria-label="공무원 봉급표" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
        <Link href="/civil-servant-pay-2026" className="text-electric hover:underline">
          2026 공무원 봉급표
        </Link>
        <Link href="/civil-servant-pay-2027" className="text-electric hover:underline">
          {CIVIL_PAY_YEAR === 2027 ? "2027 봉급표" : "2027 봉급표 전망"}
        </Link>
        <Link href="/teacher-pay-2026" className="text-electric hover:underline">
          교사 호봉표
        </Link>
        <Link href="/police-pay-2026" className="text-electric hover:underline">
          경찰 봉급표
        </Link>
        <Link href="/firefighter-pay-2026" className="text-electric hover:underline">
          소방관 봉급표
        </Link>
        <Link href="/military-pay-2026" className="text-electric hover:underline">
          군인 월급
        </Link>
      </nav>
    </div>
    </>
  );
}
