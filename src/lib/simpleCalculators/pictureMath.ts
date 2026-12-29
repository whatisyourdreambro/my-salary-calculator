// 간이 계산기 결과 그림의 셈 (2026-12-27, 구역 D) — 서버(첫 화면)와 화면(값을 바꿀 때)이 같이 쓴다. 그림 고르기는 pictures.ts
import type { CalculatorResult } from "./types";

type Inputs = Record<string, number>;
export type Scale = [from: number, to: number, step: number];

/** 그림에 적힌 이름을 값으로 — "p"·"s0"·"@rate"·"s0-p" */
export const pick = (name: string, result: CalculatorResult, inputs: Inputs): number =>
  name.split(/(?=[+-])/).reduce((sum, part) => {
    const key = part.replace(/^[+-]/, "");
    const value = key === "p" ? result.primary.value : key[0] === "@" ? inputs[key.slice(1)] : result.secondary?.[Number(key.slice(1))]?.value ?? NaN;
    return part[0] === "-" ? sum - value : sum + value;
  }, 0);

/** 그 값의 단위 — 셈이면 첫 이름의 것. "원/외화 1단위"는 "원/외화"로 줄인다 */
export const unitOf = (name: string, result: CalculatorResult, fields: Array<{ name: string; suffix?: string }>) => {
  const key = name.split(/[+-]/)[0];
  const unit = key === "p" ? result.primary.suffix : key[0] === "@" ? fields.find((f) => f.name === key.slice(1))?.suffix : result.secondary?.[Number(key.slice(1))]?.suffix;
  return unit?.replace(" 1단위", "");
};

/** 같은 것을 답하는 결과인가 — 이름 속 숫자("20년 후 실질 가치")는 견주지 않는다 */
const kind = ({ primary }: CalculatorResult) => primary.label.replace(/[\d.,]+/g, "#") + primary.suffix;
/** lead: 큰 답의 이름도 본다 — 아래 줄만으로 그리는 그림(예: 거꾸로 계산해도 같은 몫)은 보지 않는다 */
export const rowsOf = (result: CalculatorResult, lead = true) => [...(lead ? [kind(result)] : []), ...(result.secondary ?? []).map((row) => row.label.replace(/[\d.,]+/g, "#"))].join("|");
/** 그림이 큰 답(p)을 쓰나 */
export const usesAnswer = (names: string[]) => names.some((name) => /(^|[+-])p/.test(name));

export interface Plot {
  /** 0~100 칸의 선. 계산할 수 없는 곳에서는 끊긴다 */
  line: string;
  /** 지금 자리(%) — y 는 위에서부터 */
  x: number;
  y: number;
}

const percent = (n: number) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;

/** 한 칸을 막대의 왼쪽 끝에서 오른쪽 끝까지 바꿀 때 결과가 그리는 선. 그릴 것이 없으면 null */
export function plot(run: (x: number) => CalculatorResult, [from, to, step]: Scale, value: number, now: CalculatorResult): Plot | null {
  const n = Math.min(48, Math.round((to - from) / step));
  // 눈금에 맞춘 자리에서만 계산한다(개월·명은 정수라야 답이 있다)
  const xs = Array.from({ length: n + 1 }, (_, i) => Number((from + Math.round(((to - from) * i) / n / step) * step).toFixed(6)));
  const ys = xs.map((x) => {
    try {
      const r = run(x);
      return r.status !== "invalid" && kind(r) === kind(now) ? r.primary.value : NaN;
    } catch { return NaN; }
  });
  const sorted = ys.filter(Number.isFinite).sort((a, b) => a - b);
  if (sorted.length < 2) return null;
  const at = (q: number) => sorted[Math.round((sorted.length - 1) * q)];
  // 0 에서 시작하고, 한쪽 끝에서 치솟는 선(1/x 꼴)은 그 부분을 잘라 나머지가 납작해지지 않게 한다
  const high = Math.max(0, at(0.8) > 0 ? Math.min(at(1), at(0.8) * 2.2) : at(1));
  const low = Math.min(0, at(0.2) < 0 ? Math.max(at(0), at(0.2) * 2.2) : at(0));
  if (high === low) return null;
  const down = (v: number) => ((high - v) / (high - low)) * 100;
  let pen = "M";
  const line = ys.map((v, i) => {
    if (!(v <= high && v >= low)) { pen = "M"; return ""; }
    const point = `${pen}${percent(((xs[i] - from) / (to - from)) * 100)} ${percent(down(v))}`;
    pen = "L";
    return point;
  }).join("");
  return { line, x: percent(((value - from) / (to - from)) * 100), y: percent(down(now.primary.value)) };
}

/** 선 아래를 채울 길 — 끊긴 토막마다 0 의 자리까지 내려 닫는다 */
export const under = (line: string) => line.split("M").filter(Boolean).map((part) => {
  const points = part.split("L"), x = (point: string) => point.split(" ")[0];
  return `M${x(points[0])} 100L${points.join("L")}L${x(points[points.length - 1])} 100Z`;
}).join("");
