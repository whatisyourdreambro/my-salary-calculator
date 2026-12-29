// 검색 결과 줄 앞의 작은 그림 — 갈래마다 그림과 색이 다르다. 검색 창(SearchBody)과 없는 쪽(MissingPageHelp)이 함께 쓴다 (2026-12-27).
import { BookA, BookOpen, Building2, Calculator, CalendarDays, Coins, LayoutGrid, MessageCircleQuestion, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import type { SearchCategory } from "@/lib/searchEngine";

const TONE: Record<SearchCategory, readonly [LucideIcon, string]> = {
  회사: [Building2, "--chart-1"],
  계산기: [Calculator, "--chart-3"],
  가이드: [BookOpen, "--chart-4"],
  용어: [BookA, "--chart-2"],
  "Q&A": [MessageCircleQuestion, "--chart-2"],
  시즌: [CalendarDays, "--chart-5"],
  도구: [LayoutGrid, "--chart-2"],
  연봉: [Coins, "--chart-5"],
};

export default function SearchTile({ category, Icon = TONE[category][0] }: { category: SearchCategory; Icon?: LucideIcon }) {
  return <span aria-hidden="true" className="ms-tile" style={{ "--c": `var(${TONE[category][1]})` } as CSSProperties}><Icon size={20} /></span>;
}
