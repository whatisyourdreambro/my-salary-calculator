// 휴대폰 메뉴의 "저장한 쪽" — 별을 누른 쪽 가운데 마지막 셋과, 모두 보는 길 (2026-12-27).
// 종전에는 별을 눌러도 어디에 저장됐는지 알 수 없었다: 머리글의 별 배지는 넓은 화면에만 있다. 저장한 것이 없으면 그리지 않는다.
import { ChevronRight, Star } from "lucide-react";
import Link from "@/components/AppLink";
import type { FavoriteItem } from "@/components/FavoritesButton";
import { trackBookmarkClick } from "@/lib/analytics";

export default function SavedInMenu({ items, english, dashboard, onClose }: { items: readonly FavoriteItem[]; english: boolean; dashboard: string; onClose: () => void }) {
  if (!items.length) return null;
  const latest = [...items].sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt)).slice(0, 3);
  const open = (path: string) => {
    trackBookmarkClick(path, "menu_saved");
    onClose();
  };
  return (
    <section aria-label={english ? "Saved pages" : "저장한 쪽"} className="rounded-2xl border border-border bg-background px-4 pb-1 pt-2">
      <Link href={dashboard} onClick={() => open(dashboard)} className="flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground no-underline">
        <Star size={17} aria-hidden="true" className="fill-[#ffc53d] text-[#ffc53d]" />
        <span className="flex-1">{english ? `Saved pages (${items.length})` : `저장한 쪽 ${items.length}개`}</span>
        <span className="text-[13px] font-medium text-link">{english ? "See all" : "모두 보기"}</span>
      </Link>
      <ul>
        {latest.map((item) => (
          <li key={item.path} className="border-t border-border/70">
            <Link href={item.path} onClick={() => open(item.path)} className="flex min-h-11 items-center gap-2 text-[15px] text-foreground no-underline hover:text-link">
              <span className="min-w-0 flex-1 truncate">{item.title}</span>
              <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
