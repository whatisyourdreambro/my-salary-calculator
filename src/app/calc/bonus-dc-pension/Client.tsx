"use client";

// /calc/bonus-dc-pension — 성과급 퇴직연금(DC) 계산기의 입력과 결과 (2026-12-26 신설). 계산은 src/lib/bonusDcPension.ts.
// - 금액 칸은 휴대폰에서 치기 쉽게 만원 단위다(기본값은 다른 성과급 계산기처럼 숫자만 적는다).
// - 친 글자는 그대로 두고, 셈은 범위에 맞춘 값(result.input)으로 한다. 칸을 벗어나면 그 칸의 글자만 그 값으로 맞춘다.
// - 결과 상자는 어떤 입력에서도 줄 구성이 같다 — 값만 바뀌어 아래 광고가 오르내리지 않게 한다.
// - 연봉·성과급·근속·넣는 해는 칸의 아래 테두리를 밀어도 바뀐다(Slider edge). 결과가 화면 아래에 있으면 머리글 밑에 답이 뜬다(LiveAnswer, 2027-01-01).
// - 광고 자리는 /calc/severance-vs-pension 과 같다: 입력 → 결과 → CalcResultAd 하나.
import { useMemo, useState, type ReactNode } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import LiveAnswer from "@/components/calc/LiveAnswer";
import Slider from "@/components/calc/Slider";
import Meter from "@/components/motion/Meter";
import Reels from "@/components/motion/Reels";
import NumberInput from "@/components/NumberInput";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";
import {
  BONUS_DC_LIMITS,
  calculateBonusDcPension,
  formatWonKorean,
  RECEIVE_METHODS,
  type BonusDcPensionResult,
  type ReceiveMethod,
} from "@/lib/bonusDcPension";

const MANWON = 10_000;
const RATIO_CHOICES = [10, 20, 30, 50] as const;
const RETURN_CHOICES = [-5, 0, 3, 5] as const;

type Raw = {
  salary: string;
  bonus: string;
  ratio: string;
  tenure: string;
  times: string;
  /** 다른 퇴직금 — 빈 글자면 연봉 ÷ 12 × 근속연수로 어림한다 */
  other: string;
  yearsLeft: string;
  returnRate: string;
  receive: ReceiveMethod;
};
const DEFAULT_RAW: Raw = {
  salary: "10000",
  bonus: "10000",
  ratio: "20",
  tenure: "25",
  times: "1",
  other: "",
  yearsLeft: "0",
  returnRate: "0",
  receive: "lump",
};

const num = (raw: string) => Number(raw) || 0;
const signedWon = (won: number) => `${won > 0 ? "+" : ""}${formatWonKorean(won)}`;

/** 결과의 첫 문장 — 어느 쪽이 얼마 더 남는지 두 줄로. 셋째 값은 바뀔 때 드럼으로 도는 금액 */
function headlineOf(result: BonusDcPensionResult, ready: boolean): [side: string, rest: string, amount?: string] {
  if (!ready) return ["연봉과 성과급을 넣으면", "차이가 나옵니다"];
  if (result.deposit === 0) return ["넣는 돈이 0원이라", "차이가 없습니다"];
  if (result.difference === 0) return ["두 쪽에", "같은 돈이 남습니다"];
  return [result.difference > 0 ? "적립 쪽이" : "현금 쪽이", " 더 남습니다", formatWonKorean(Math.abs(result.difference))];
}

const INPUT =
  "w-full min-w-0 rounded-xl border border-canvas-200 bg-canvas-50 py-3 pl-3 text-lg font-black tabular-nums text-navy transition placeholder:text-faint-blue focus:outline-none focus:ring-2 focus:ring-electric/50 dark:border-canvas-700 dark:bg-canvas-800 dark:text-canvas-50 sm:pl-4";
const LABEL = "block break-keep text-xs font-bold leading-4 text-faint-blue";
const HINT = "break-keep text-xs leading-4";
const choiceClass = (active: boolean) =>
  `min-h-11 min-w-0 rounded-xl border px-1 text-sm font-bold transition-colors ${
    active
      ? "border-electric bg-electric text-white"
      : "border-canvas-200 bg-white text-navy hover:border-electric dark:border-canvas-700 dark:bg-canvas-900 dark:text-canvas-50"
  }`;

function Field({
  id,
  label,
  unit,
  hint,
  warn = false,
  slide,
  children,
}: {
  id: string;
  label: string;
  unit: string;
  hint?: string;
  /** 넣은 값이 범위를 넘어 맞춘 값으로 셈하고 있을 때 */
  warn?: boolean;
  /** 칸의 아래 테두리에 얹는 막대 — 손잡이의 아래 절반이 나오므로 안내 글을 그만큼 내린다 */
  slide?: { value: number; min: number; max: number; step: number; onChange: (value: number) => void };
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col justify-end">
      <label htmlFor={id} className={`${LABEL} mb-1.5`}>
        {label}
      </label>
      <div className="relative">
        {children}
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-faint-blue sm:right-3">{unit}</span>
        {slide && <Slider edge quiet label={label} text="" {...slide} />}
      </div>
      {hint && (
        <p id={`${id}-hint`} className={`${HINT} ${slide ? "mt-5" : "mt-1.5"} ${warn ? "font-bold text-rose-600 dark:text-rose-400" : "text-faint-blue"}`}>
          {hint}
        </p>
      )}
    </div>
  );
}

function CompareBar({ label, value, share, strong, children }: { label: string; value: string; share: number; strong: boolean; children: ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 break-keep text-sm font-bold text-navy dark:text-canvas-50">{label}</span>
        <span className={`shrink-0 whitespace-nowrap text-xl font-black tabular-nums ${strong ? "text-electric" : "text-navy dark:text-canvas-50"}`}>
          {value}
        </span>
      </div>
      <Meter value={share / 100} color={strong ? "var(--pay-net)" : "hsl(var(--muted-foreground) / 0.7)"} className="mt-1.5 h-2.5" />
      <div className="mt-1.5 break-keep text-xs leading-5 text-faint-blue">{children}</div>
    </div>
  );
}

/** 설명(둘째 dd)은 줄 전체를 쓴다 — 금액이 길어져도 설명이 두 줄로 접히지 않는다 */
function ResultRow({ label, note, value }: { label: string; note: string; value: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 border-t border-canvas-100 py-2.5 dark:border-canvas-800">
      <dt className="break-keep text-sm text-navy dark:text-canvas-50">{label}</dt>
      <dd className="min-w-14 whitespace-nowrap text-right text-base font-black tabular-nums text-navy dark:text-canvas-50">{value}</dd>
      <dd className="col-span-2 break-keep text-xs leading-4 text-faint-blue">{note}</dd>
    </div>
  );
}

export default function BonusDcPensionClient({ initial }: { initial?: Partial<Raw> } = {}) {
  const [raw, setRaw] = useState<Raw>(() => ({ ...DEFAULT_RAW, ...initial }));
  const [otherTouched, setOtherTouched] = useState(Boolean(initial?.other));
  const set = <K extends keyof Raw>(key: K, value: Raw[K]) => setRaw((prev) => ({ ...prev, [key]: value }));

  const result = useMemo(
    () =>
      calculateBonusDcPension({
        salary: num(raw.salary) * MANWON,
        bonus: num(raw.bonus) * MANWON,
        ratio: num(raw.ratio),
        tenure: num(raw.tenure),
        times: num(raw.times),
        otherSeverance: raw.other === "" ? null : num(raw.other) * MANWON,
        yearsLeft: num(raw.yearsLeft),
        returnRate: num(raw.returnRate),
        receive: raw.receive,
      }),
    [raw],
  );
  const { input } = result;

  // 벗어난 그 칸의 글자만 셈에 쓴 값으로 맞춘다. 근속에 걸려 줄여 셈한 다른 칸은 붉은 안내로만 알린다 —
  // 함께 고치면 근속을 잘못 쳤다가 바로잡아도 '몇 해 넣나요'가 말없이 줄어든 채로 남는다.
  const settle = (key: "ratio" | "tenure" | "times" | "yearsLeft" | "returnRate") => () => set(key, String(input[key]));

  const slideTo = (key: "salary" | "bonus" | "tenure" | "times") => (value: number) => set(key, String(value));

  const maxTenure = BONUS_DC_LIMITS.tenure[1];
  const maxTimes = Math.min(BONUS_DC_LIMITS.times[1], input.tenure);
  const maxYearsLeft = Math.min(BONUS_DC_LIMITS.yearsLeft[1], input.tenure - input.times);
  const tenureOver = num(raw.tenure) > maxTenure;
  const timesOver = num(raw.times) > maxTimes;
  const yearsLeftOver = num(raw.yearsLeft) > maxYearsLeft;
  const autoOther = String(Math.round(input.otherSeverance / MANWON));

  const ready = input.salary > 0 && input.bonus > 0;
  const measurement = useCalculatorMeasurement({
    calcType: "bonus_dc_pension",
    valid: ready && [result.atRetirement, result.cashKept, result.lessNow, result.extraTax].every(Number.isFinite),
    resultKey: result,
    allowNegativeInput: true,
  });

  const receive = RECEIVE_METHODS.find((method) => method.id === input.receive) ?? RECEIVE_METHODS[0];
  const taxShare = `${Math.round(receive.taxFactor * 100)}%`;
  const [headSide, headRest, headAmount] = headlineOf(result, ready);
  const longest = Math.max(result.atRetirement, result.cashKept, 1);
  const shareOf = (won: number) => (ready ? Math.max(0, Math.min(100, (won / longest) * 100)) : 0);
  const show = (text: string) => (ready ? text : "–");
  const putText = input.times === 1 ? "한 번" : `해마다 ${input.times}번`;
  // 실제로는 받는 해마다 비율이 다르다(10년째까지 70%, 20년째까지 60%) — 여기서는 모두 고른 비율로 낸다고 본다
  const receiveText = receive.id === "lump" ? "한 번에 받는 경우" : `연금으로 받는 경우(세금은 모두 ${taxShare})`;

  return (
    <div className="mb-10 space-y-5">
      {/* 입력 */}
      <div
        {...measurement.inputProps}
        className="space-y-6 rounded-2xl border border-canvas-200 bg-white p-4 dark:border-canvas-800 dark:bg-canvas-900 sm:p-6"
      >
        <div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Field id="bdc-salary" label="연봉(세전, 성과급 제외)" unit="만원" hint={`세전 ${formatWonKorean(input.salary)}`} slide={{ value: num(raw.salary), min: 0, max: 20_000, step: 100, onChange: slideTo("salary") }}>
              <NumberInput
                id="bdc-salary"
                inputMode="numeric"
                allowNegative={false}
                maxLength={7}
                enterKeyHint="done"
                placeholder="0"
                value={raw.salary}
                onValueChange={(value) => set("salary", value)}
                aria-describedby="bdc-salary-hint"
                className={`${INPUT} pr-10 sm:pr-12`}
              />
            </Field>
            <Field id="bdc-bonus" label="한 해 성과급(세전)" unit="만원" hint={`세전 ${formatWonKorean(input.bonus)}`} slide={{ value: num(raw.bonus), min: 0, max: 20_000, step: 100, onChange: slideTo("bonus") }}>
              <NumberInput
                id="bdc-bonus"
                inputMode="numeric"
                allowNegative={false}
                maxLength={7}
                enterKeyHint="done"
                placeholder="0"
                value={raw.bonus}
                onValueChange={(value) => set("bonus", value)}
                aria-describedby="bdc-bonus-hint bdc-bonus-help"
                className={`${INPUT} pr-10 sm:pr-12`}
              />
            </Field>
          </div>
          <p id="bdc-bonus-help" className={`${HINT} mt-2 text-faint-blue`}>
            SK하이닉스는 그해 바로 주는 몫(2026년에는 전체의 80%)만 적립 대상입니다.
          </p>
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <span id="bdc-ratio-label" className={LABEL}>
              적립 비율
            </span>
            <span className="shrink-0 text-xs font-bold leading-4 text-electric">{`한 해 ${formatWonKorean(result.deposit)} 적립`}</span>
          </div>
          <div role="group" aria-labelledby="bdc-ratio-label" className="grid grid-cols-4 gap-2">
            {RATIO_CHOICES.map((ratio) => (
              <button
                key={ratio}
                type="button"
                aria-pressed={input.ratio === ratio}
                onClick={() => set("ratio", String(ratio))}
                className={choiceClass(input.ratio === ratio)}
              >
                {ratio}%
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <label htmlFor="bdc-ratio" className={LABEL}>
              규약의 비율이 다르면 직접 입력(0~100%)
            </label>
            <div className="relative w-24 shrink-0">
              <NumberInput
                id="bdc-ratio"
                inputMode="decimal"
                allowNegative={false}
                maxLength={5}
                enterKeyHint="done"
                placeholder="0"
                value={raw.ratio}
                onValueChange={(value) => set("ratio", value)}
                onBlur={settle("ratio")}
                aria-describedby="bdc-ratio-help"
                className={`${INPUT} !py-2 pr-8`}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-faint-blue">%</span>
            </div>
          </div>
          <p id="bdc-ratio-help" className={`${HINT} mt-2 text-faint-blue`}>
            회사 규약의 비율을 고르세요. 비율은 회사가 정합니다.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Field
            id="bdc-tenure"
            label="퇴직할 때 총 근속연수"
            unit="년"
            hint={tenureOver ? `${maxTenure}년으로 셈합니다` : `1~${maxTenure}년`}
            warn={tenureOver}
            slide={{ value: num(raw.tenure), min: 1, max: 40, step: 1, onChange: slideTo("tenure") }}
          >
            <NumberInput
              id="bdc-tenure"
              inputMode="numeric"
              allowNegative={false}
              maxLength={2}
              enterKeyHint="done"
              placeholder="1"
              value={raw.tenure}
              onValueChange={(value) => set("tenure", value)}
              onBlur={settle("tenure")}
              aria-describedby="bdc-tenure-hint"
              className={`${INPUT} pr-8`}
            />
          </Field>
          <Field
            id="bdc-times"
            label="몇 해 넣나요"
            unit="해"
            hint={timesOver ? `${maxTimes}해로 셈합니다` : `근속 안에서 ${maxTimes}해까지`}
            warn={timesOver}
            slide={{ value: num(raw.times), min: 1, max: Math.max(2, maxTimes), step: 1, onChange: slideTo("times") }}
          >
            <NumberInput
              id="bdc-times"
              inputMode="numeric"
              allowNegative={false}
              maxLength={2}
              enterKeyHint="done"
              placeholder="1"
              value={raw.times}
              onValueChange={(value) => set("times", value)}
              onBlur={settle("times")}
              aria-describedby="bdc-times-hint"
              className={`${INPUT} pr-8`}
            />
          </Field>
        </div>

        <div>
          <span id="bdc-receive-label" className={`${LABEL} mb-1.5`}>
            받는 방법
          </span>
          <div role="group" aria-labelledby="bdc-receive-label" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RECEIVE_METHODS.map((method) => {
              const active = method.id === input.receive;
              return (
                <button key={method.id} type="button" aria-pressed={active} onClick={() => set("receive", method.id)} className={`${choiceClass(active)} py-2`}>
                  <span className="block whitespace-nowrap">{method.label}</span>
                  <span className={`block whitespace-nowrap text-xs font-medium ${active ? "text-white" : "text-faint-blue"}`}>
                    {method.taxFactor === 1 ? "퇴직소득세 전부" : `퇴직소득세의 ${method.taxFactor * 100}%`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <details className="group rounded-xl border border-canvas-200 dark:border-canvas-700">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block text-sm font-bold text-navy dark:text-canvas-50">수익률과 다른 퇴직금 바꾸기</span>
              <span className={`${HINT} mt-1 block text-faint-blue`}>
                {`수익률 연 ${input.returnRate}%, 다른 퇴직금 ${formatWonKorean(input.otherSeverance)}`}
              </span>
            </span>
            <span aria-hidden className="shrink-0 text-electric transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="space-y-5 border-t border-canvas-200 p-4 dark:border-canvas-700">
            <Field id="bdc-other" label="성과급과 별도로 받을 퇴직금" unit="만원" hint="비워 두면 연봉 ÷ 12 × 근속연수로 어림합니다.">
              <NumberInput
                id="bdc-other"
                inputMode="numeric"
                allowNegative={false}
                maxLength={7}
                enterKeyHint="done"
                placeholder={autoOther}
                value={otherTouched ? raw.other : autoOther}
                onValueChange={(value) => {
                  setOtherTouched(true);
                  set("other", value);
                }}
                onBlur={() => {
                  if (raw.other === "") setOtherTouched(false);
                }}
                aria-describedby="bdc-other-hint"
                className={`${INPUT} pr-10 sm:pr-12`}
              />
            </Field>
            <Field
              id="bdc-years-left"
              label="마지막으로 넣고 퇴직까지 남은 해"
              unit="년"
              hint={yearsLeftOver ? `근속연수에 맞춰 ${maxYearsLeft}년으로 셈합니다` : `근속연수에서 넣는 해를 뺀 ${maxYearsLeft}년까지`}
              warn={yearsLeftOver}
            >
              <NumberInput
                id="bdc-years-left"
                inputMode="numeric"
                allowNegative={false}
                maxLength={2}
                enterKeyHint="done"
                placeholder="0"
                value={raw.yearsLeft}
                onValueChange={(value) => set("yearsLeft", value)}
                onBlur={settle("yearsLeft")}
                aria-describedby="bdc-years-left-hint"
                className={`${INPUT} pr-8`}
              />
            </Field>
            <div>
              <Field id="bdc-return" label="연 수익률(-20~20%)" unit="%">
                <NumberInput
                  id="bdc-return"
                  inputMode="decimal"
                  allowNegative
                  maxLength={5}
                  enterKeyHint="done"
                  placeholder="0"
                  value={raw.returnRate}
                  onValueChange={(value) => set("returnRate", value)}
                  onBlur={settle("returnRate")}
                  aria-describedby="bdc-return-help"
                  className={`${INPUT} pr-8`}
                />
              </Field>
              <div role="group" aria-label="연 수익률 보기" className="mt-2 grid grid-cols-4 gap-2">
                {RETURN_CHOICES.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    aria-pressed={input.returnRate === rate}
                    onClick={() => set("returnRate", String(rate))}
                    className={choiceClass(input.returnRate === rate)}
                  >
                    {rate}%
                  </button>
                ))}
              </div>
              <p id="bdc-return-help" className={`${HINT} mt-2 text-faint-blue`}>
                현금도 같은 수익률로 굴리고 이자·배당 세금 15.4%를 뗀다고 봅니다. 한 번만 넣고 남은 해가 0년이면 굴릴 기간이 없어 결과가 그대로입니다.
              </p>
            </div>
          </div>
        </details>
      </div>

      {/* 결과 */}
      <LiveAnswer to="bdc-answer" label={headAmount ? headSide : "차이"} text={headAmount ? `+${headAmount}` : "–"} />
      <section
        ref={measurement.resultRef}
        aria-label="계산 결과"
        className="overflow-hidden rounded-2xl bg-white dark:bg-canvas-900"
        style={{ boxShadow: "0 8px 40px #0145F225" }}
      >
        <div className="px-4 py-6 text-center min-[380px]:px-5 sm:px-8" style={{ background: "linear-gradient(135deg, #0145F2 0%, #0D5BFF 100%)" }}>
          <p
            id="bdc-answer"
            aria-live="polite"
            aria-atomic="true"
            className="scroll-mt-44 break-keep text-[length:clamp(1.25rem,6.2vw,2.25rem)] font-black leading-tight tracking-tight text-white"
          >
            {headSide} <span className="block md:inline">{headAmount ? <>약 <Reels text={headAmount} /></> : null}{headRest}</span>
          </p>
          <p className="mt-3 min-h-10 text-balance break-keep text-sm font-medium leading-5 text-white/90 sm:min-h-5">
            {ready ? `${formatWonKorean(result.deposit)}을 ${putText} 넣고 ` : "금액은 만원 단위로 적습니다. "}
            <span className="whitespace-nowrap">{ready ? `근속 ${input.tenure}년에` : "1억원이면 10,000입니다."}</span>
            {ready && ` 퇴직해 ${receiveText}`}
          </p>
        </div>

        <div className="space-y-4 px-4 pt-5 min-[380px]:px-5 sm:px-8">
          <CompareBar label="퇴직할 때 받는 돈" value={show(formatWonKorean(result.atRetirement))} share={shareOf(result.atRetirement)} strong>
            <p>
              {ready
                ? `적립금 ${formatWonKorean(result.accumulated)}에서 세금 ${formatWonKorean(result.taxPaid)}을 뗀 돈`
                : "적립금에서 퇴직소득세를 뗀 돈"}
            </p>
            {/* 공단 안내를 확인하면 이 줄과 셋째 안내 문장을 함께 지운다 */}
            <p>{`건강·요양보험료가 붙는다고 보면 ${show(formatWonKorean(result.healthSensitivity))}`}</p>
          </CompareBar>
          <CompareBar
            label="현금으로 받아 굴렸을 때"
            value={show(formatWonKorean(result.cashKept))}
            share={shareOf(result.cashKept)}
            strong={false}
          >
            <p>같은 수익률로 굴리고 이자·배당 세금 15.4%를 뗀 돈</p>
          </CompareBar>
        </div>

        <dl className="mt-4 px-4 pb-2 min-[380px]:px-5 sm:px-8">
          <ResultRow label="차이" note="퇴직할 때 받는 돈에서 현금 쪽을 뺀 값" value={show(signedWon(result.difference))} />
          <ResultRow label="지금 통장에 덜 들어오는 돈" note="한 해, 세금과 보험료를 뗀 뒤" value={show(formatWonKorean(result.lessNow))} />
          <ResultRow
            label="늘어나는 퇴직소득세"
            note={
              ready
                ? `적립금의 ${result.extraTaxPct.toFixed(1)}%${receive.taxFactor === 1 ? "" : `, 연금이면 그 ${taxShare}인 ${formatWonKorean(result.taxPaid)}만`}`
                : "적립금 때문에 더 내는 세금"
            }
            value={show(formatWonKorean(result.extraTax))}
          />
          <ResultRow
            label="적립금이 이만큼 줄면 현금과 같아집니다"
            note={ready && result.deposit > 0 && result.breakEvenLossPct === null ? "지금도 현금 쪽이 같거나 더 남습니다" : "이보다 더 줄면 현금 쪽이 더 남습니다"}
            value={ready && result.breakEvenLossPct !== null ? `${result.breakEvenLossPct.toFixed(1)}%` : "–"}
          />
        </dl>

        <ul className="space-y-1.5 bg-canvas-50 px-4 py-4 text-xs leading-5 text-muted-blue dark:bg-canvas-800 dark:text-canvas-300 min-[380px]:px-5 sm:px-8">
          {[
            "비율은 회사 규약이 정하고 해마다 바꿀 수 없습니다.",
            "연봉과 성과급이 해마다 같고 2027년 세율이 그대로라고 본 어림값입니다. 만원 아래는 반올림해서, 더하거나 뺀 값이 1만원쯤 다를 수 있습니다.",
            "건강·요양보험료는 적립한 돈에 붙지 않는 것으로 셈했습니다. 성과급 적립을 직접 다룬 공단 안내는 찾지 못했습니다.",
          ].map((note) => (
            <li key={note} className="relative break-keep pl-3 before:absolute before:left-0 before:content-['·']">
              {note}
            </li>
          ))}
        </ul>
      </section>

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}
