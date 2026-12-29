// 간이 계산기 입력 칸을 화면에 어떻게 놓을지 (2026-12-27, 구역 D) — 서버에서만 부른다(/calc/[slug]/page.tsx).
//
// 202종의 칸 697개에는 min·max 가 1조원처럼 계산을 지키는 값으로만 적혀 있어, 그대로 막대에 쓰면 눈금이 되지 않는다.
//  - fieldScale: 예시 값과 단위에서 손으로 미는 막대의 양 끝과 눈금을 정한다. 계산이 받는 범위(min·max)를 벗어나지 않는다.
//    칸에 더 큰 값을 치면 화면이 막대를 늘린다(SimpleCalculatorView).
//  - fieldHint: 칸마다 되풀이되던 틀 문장("0~50% 범위의 가정값입니다." 등 440여 칸)은 빼고, 그 칸에만 있는 안내만 남긴다.
//    범위를 벗어나면 칸 안에 범위가 뜬다.
import { dayInKorea, fieldsOn } from "./dated";
import type { CalculatorDef, CalculatorField } from "./types";

/** 고르기·날짜·반 칸처럼 그 칸에만 있는 것 — 없으면 화면에 보내지 않는다 */
const EXTRAS = ["choices", "beside", "half", "names", "later", "monthDay"] as const;

export interface FieldView extends Pick<CalculatorField, "name" | "label" | "defaultValue" | "suffix" | "min" | "max" | (typeof EXTRAS)[number]> {
  hint?: string;
  /** 막대의 [왼쪽 끝, 오른쪽 끝, 한 눈금] — 고르는 칸과 날짜 칸에는 없다 */
  scale?: [number, number, number];
}

/**
 * 필드 하한 — 명시 min 이 없으면 금액·수량은 0 이상으로 본다. 비율(%·%p)과 음수 기본값 필드만 음수를 허용한다.
 * 2026-09-11 전수 프로브: batch1/2 의 100종이 음수 재산세(-300,000원)·음수 등록면허세 같은 무의미한 결과를
 * 경고 없이 냈다. 하한이 0 이면 NumberInput 이 '-' 입력을 막고 범위 안내가 바로 뜬다.
 */
export const fieldMin = (f: CalculatorField): number | undefined =>
  f.min ?? (f.defaultValue < 0 || /%/.test(f.suffix ?? "") ? undefined : 0);

const GENERIC = /^(실제 금액 또는 비교할 가정값|같은 기간의 원화 금액을 입력|계산에 사용할 수량이나 기간|계약서·견적 또는 직접 정한 가정)|범위의 가정값입니다\.$/;
export const fieldHint = (f: CalculatorField): string | undefined => (f.hint && !GENERIC.test(f.hint) ? f.hint : undefined);

/** list 에서 n 이상인 첫 값 */
const reach = (n: number, list: number[]) => list.find((x) => x >= n) ?? list[list.length - 1];
/** 1·2·3·5 × 10^k 로 올린 값 */
const round = (n: number) => { const p = 10 ** Math.floor(Math.log10(n)); return reach(n / p - 1e-9, [1, 2, 3, 5, 10]) * p; };
/** 막대를 100칸 남짓으로 나누는 눈금: 1 또는 5 × 10^k */
const notch = (max: number) => { const p = 10 ** Math.floor(Math.log10(max / 100) + 1e-9); return max / 100 >= p * 5 - 1e-9 ? p * 5 : p; };

function natural(f: CalculatorField, peer: number): [number, number, number] {
  const d = Math.abs(f.defaultValue), unit = f.suffix ?? "";
  // 이름에 범위가 적힌 칸 — "활동지수 (1.2~1.9)"
  const said = /\(([\d.]+)~([\d.]+)\)/.exec(f.label);
  if (said) return [Number(said[1]), Number(said[2]), 0.05];
  if (f.defaultValue < 0) return [-reach(d, [24, 100, 1000]), reach(d, [24, 100, 1000]), 1];
  if (/^%/.test(unit)) return !d ? [0, 20, 0.1] : d <= 1 ? [0, 3, 0.05] : d <= 5 ? [0, 10, 0.1] : d <= 12 ? [0, 20, 0.1] : [0, 100, 1];
  if (/^개월/.test(unit)) return [1, reach(d * 1.6, [12, 24, 36, 60, 120, 240, 360, 480, 600]), 1];
  if (unit === "년") return [1, reach(d * 1.5, [5, 10, 20, 30, 50, 100]), 1];
  if (unit === "월") return [1, 12, 1];
  if (unit === "세") return [0, reach(d * 2, [20, 100]), 1];
  if (unit === "시") return [0, 24, 1];
  if (unit === "일") return [0, reach(d, [31, 100, 366, 730]), 1];
  if (unit === "시간") { const top = reach(d * 1.2, [24, 80, 300, 744]); return [0, top, top <= 24 ? 0.5 : 1]; }
  if (unit === "분") return [0, reach(d * 1.5, [60, 120, 240, 480]), 5];
  if (unit === "kg" && d >= 40) return [30, 150, 1];
  if (unit === "cm") return [120, 210, 1];
  if (unit === "kcal") return [800, 4000, 10];
  if (unit === "지수") return [50, 200, 1];
  if (unit === "명") { const top = Math.max(10, round(d * 2)); return [1, top, 1]; }
  if (/^(건|개|회|편|인일|단위)/.test(unit)) { const top = Math.max(10, round(d * 3)); return [0, top, Math.max(1, notch(top))]; }
  if (/^원\//.test(unit)) { const top = round(d * 2); return [0, top, top <= 5000 ? 1 : 10]; }
  // 금액: 큰 돈은 예시의 네 배까지, 시급·단가처럼 작은 돈은 세 배, 환율·유가 같은 1,000원대는 두 배까지
  const top = round((d || peer) * (unit !== "원" ? 3 : !d || d >= 100_000 ? 4 : d < 2000 && d > 1000 ? 2 : 3));
  return [0, top, unit === "원" && top > 5000 && top <= 50_000 ? 100 : notch(top)];
}

/** 소수 눈금의 자잘한 오차를 지운다 */
const tidy = (n: number) => Number(n.toFixed(6));

export function fieldScale(f: CalculatorField, calc: Pick<CalculatorDef, "fields">): [number, number, number] {
  // 예시 값이 0 인 칸(수수료·시작 자금 등)은 같은 계산기의 다른 금액에서 크기를 짐작한다
  const peer = Math.max(...calc.fields.filter((x) => x.suffix === f.suffix).map((x) => x.defaultValue / 4), f.suffix === "원" ? 250_000 : 10);
  const [low, high, step] = natural(f, peer);
  const min = Math.max(low, fieldMin(f) ?? low), max = Math.min(high, f.max ?? high);
  // 한 눈금이 정수여야 하는 칸(개월·명 등)은 natural 이 이미 1 이상으로 정한다
  return [tidy(Math.ceil(min / step - 1e-9) * step), tidy(Math.floor(max / step + 1e-9) * step), tidy(step)];
}

/** day: 예시 값을 맞출 날(한국 날짜) — 서버에서는 빌드한 날 */
export const fieldViews = (calc: Pick<CalculatorDef, "fields">, day = dayInKorea(new Date())): FieldView[] => {
  const fields = fieldsOn(calc.fields, day);
  return fields.map((f) => ({
    name: f.name, label: f.label, defaultValue: f.defaultValue, suffix: f.suffix, min: fieldMin(f), max: f.max, hint: fieldHint(f),
    scale: f.choices || f.monthDay ? undefined : fieldScale(f, { fields }),
    ...Object.fromEntries(EXTRAS.filter((key) => f[key] !== undefined).map((key) => [key, f[key]])),
  }));
};
