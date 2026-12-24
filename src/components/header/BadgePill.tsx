// src/components/header/BadgePill.tsx
//
// 헤더 메뉴 항목의 작은 표시(HOT·NEW·시즌·추천) — 데스크톱·모바일 메뉴가 함께 쓴다.

import { Sparkles, Flame, Calendar, Star } from "lucide-react";
import type { Badge } from "./navConfig";

const BADGES: Record<Badge, { ko: string; en: string; Icon: typeof Sparkles }> = {
  HOT: { ko: "HOT", en: "HOT", Icon: Flame },
  NEW: { ko: "NEW", en: "NEW", Icon: Sparkles },
  SEASON: { ko: "시즌", en: "SEASON", Icon: Calendar },
  MUST: { ko: "추천", en: "PICK", Icon: Star },
};

export default function BadgePill({ badge, locale }: { badge: Badge; locale: "ko" | "en" }) {
  const { Icon, [locale]: label } = BADGES[badge];
  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-secondary text-muted-foreground text-[10px] font-medium flex-shrink-0"
    >
      <Icon size={9} strokeWidth={2.5} aria-hidden="true" />
      {label}
    </span>
  );
}
