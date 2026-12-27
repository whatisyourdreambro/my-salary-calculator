// src/components/header/BadgePill.tsx
//
// 헤더 메뉴 항목의 작은 표시(HOT·NEW·시즌·추천) — 데스크톱·모바일 메뉴가 함께 쓴다.
// 2026-12-27: 9px 아이콘(보이지 않는 크기인데 모든 쪽의 HTML·스크립트에 실렸다) 대신 색으로 구별한다.

import type { Badge } from "./navConfig";

const BADGES: Record<Badge, { ko: string; en: string; tone: string }> = {
  HOT: { ko: "HOT", en: "HOT", tone: "bg-red-50 text-red-700" },
  NEW: { ko: "NEW", en: "NEW", tone: "bg-accent text-link" },
  SEASON: { ko: "시즌", en: "SEASON", tone: "bg-emerald-50 text-emerald-800" },
  MUST: { ko: "추천", en: "PICK", tone: "bg-amber-50 text-amber-800" },
};

export default function BadgePill({ badge, locale }: { badge: Badge; locale: "ko" | "en" }) {
  const { tone, [locale]: label } = BADGES[badge];
  return <span className={`flex-shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold leading-4 ${tone}`}>{label}</span>;
}
