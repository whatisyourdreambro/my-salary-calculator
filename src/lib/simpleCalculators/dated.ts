// 간이 계산기의 예시 값을 그날에 맞춘다 (2026-12-27) — 서버(빌드한 날)와 화면(방문한 날)이 같은 식을 쓴다.
//  - later: 해가 바뀌면 달라지는 값(최저시급, 원천징수세율). 한국 시각 1월 1일 0시를 지나면 새로 게시하지 않아도 방문한 화면에서 스스로 넘어간다.
//  - monthDay: 이번 달의 며칠. 두 시계(12월 31일 23시 59분과 1월 1일 0시)는 시험 y27WithholdingCalculator.test.ts 가 붙잡아 둔다.
import { toKstIsoDateTime } from "@/config/siteDates";
import type { CalculatorField } from "./types";

type Dated = Pick<CalculatorField, "defaultValue" | "later" | "monthDay">;

/** 그 시각의 한국 날짜 — "2027-01-01" */
export const dayInKorea = (now: Date): string => toKstIsoDateTime(now).slice(0, 10);

/** 그날의 예시 값 */
export const defaultOn = ({ defaultValue, later, monthDay }: Dated, day: string): number =>
  monthDay ? Number(day.slice(0, 7).replace("-", "")) * 100 + monthDay : later && day >= later.from ? later.value : defaultValue;

/** 예시 값을 그날의 것으로 바꾼 칸들 — 달라진 것이 없으면 받은 배열 그대로 */
export const fieldsOn = <T extends Dated>(fields: T[], day: string): T[] =>
  fields.every((f) => defaultOn(f, day) === f.defaultValue) ? fields : fields.map((f) => ({ ...f, defaultValue: defaultOn(f, day) }));
