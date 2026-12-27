"use client";

// Header 즐겨찾기 배지 — 저장 개수를 상시 노출해 /dashboard 재방문 루프를 만든다.
// count가 0이면 아예 렌더하지 않아 기존 레이아웃 불변 (hydration mismatch 없음:
// SSR·초기 렌더 = null → mount effect 후 표시).

import Link from "@/components/AppLink";
import { Star } from "lucide-react";
import { trackBookmarkClick } from "@/lib/analytics";
import { usePathname } from "next/navigation";
import { useFavorites } from "./useFavorites";

/** 단추 귀퉁이의 작은 개수. 자리를 차지하지 않는다(absolute). 저장하면 별이 날아와 앉을 즈음(약 0.5초 뒤) 톡 튀어나온다 */
export function FavoritesCount({ count, ticks, className = "" }: { count: number; ticks: number; className?: string }) {
  if (!count) return null;
  return (
    <span
      key={ticks}
      aria-hidden="true"
      data-ms-enter={ticks ? "pop" : undefined}
      style={ticks ? { "--ms-after": 7 } as React.CSSProperties : undefined}
      className={`pointer-events-none absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ffc53d] px-1 text-[10px] font-bold leading-none text-[#3d2c00] ${className}`}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

export default function FavoritesBadge() {
  const pathname = usePathname();
  const isEnglish = /^\/en(?:\/|$)/.test(pathname ?? "");
  const destination = isEnglish ? "/en/dashboard" : "/dashboard";
  const { items, ticks } = useFavorites(isEnglish);
  const count = items.length;

  if (count === 0) return null;

  return (
    <Link
      href={destination}
      lang={isEnglish ? "en" : "ko"}
      data-favorites-home=""
      aria-label={isEnglish ? `View ${count} saved English pages` : `즐겨찾기 ${count}개 보기`}
      onClick={() => trackBookmarkClick(destination, "header_badge")}
      className="ms-interactive hover:!translate-y-0 hover:!shadow-none relative inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-xl text-link hover:bg-secondary"
    >
      <Star className="w-5 h-5 fill-current" />
      <FavoritesCount count={count} ticks={ticks} />
    </Link>
  );
}
