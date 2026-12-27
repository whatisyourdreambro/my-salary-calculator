// 휴대폰 메뉴의 그림과 색. 묶음은 navConfig·navConfigEn 의 펼침 묶음 차례 그대로(성과급·계산기·연봉DB·시즌·가이드·생활금융·Fun),
// 맨 위 두 단추는 연봉 계산기·회사 연봉 찾기. 메뉴를 열 때 받는다(menuExtras.ts) — 모든 쪽의 첫 묶음에 실을 만큼 급하지 않다. 2026-12-27
import { Banknote, BookOpen, Building2, Calculator, CalendarDays, Gamepad2, Wallet, type LucideIcon } from "lucide-react";

export type Look = readonly [Icon: LucideIcon, tone: string];
export const CATEGORY_LOOKS: readonly Look[] = [
  [Banknote, "--chart-5"],
  [Calculator, "--chart-3"],
  [Building2, "--chart-1"],
  [CalendarDays, "--chart-4"],
  [BookOpen, "--chart-2"],
  [Wallet, "--chart-3"],
  [Gamepad2, "--chart-5"],
];
export const TOOL_LOOKS: readonly Look[] = [[Calculator, "--chart-3"], [Building2, "--chart-1"]];
