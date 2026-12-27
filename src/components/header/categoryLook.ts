// 메뉴 묶음의 그림과 색 — navConfig·navConfigEn 의 펼침 묶음 차례 그대로(성과급·계산기·연봉DB·시즌·가이드·생활금융·Fun). 2026-12-27
import { Banknote, BookOpen, Building2, Calculator, CalendarDays, Gamepad2, Wallet, type LucideIcon } from "lucide-react";

export type CategoryLook = readonly [Icon: LucideIcon, tone: string];
export const CATEGORY_LOOKS: readonly CategoryLook[] = [
  [Banknote, "--chart-5"],
  [Calculator, "--chart-3"],
  [Building2, "--chart-1"],
  [CalendarDays, "--chart-4"],
  [BookOpen, "--chart-2"],
  [Wallet, "--chart-3"],
  [Gamepad2, "--chart-5"],
];
