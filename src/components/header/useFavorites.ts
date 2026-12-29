// 저장한 쪽들 — 머리글의 별 배지, 메뉴 단추의 개수, 휴대폰 메뉴의 "저장한 쪽"이 함께 쓴다 (2026-12-27).
// 저장·삭제하는 즉시 따라간다(같은 탭은 이벤트, 다른 탭은 storage). 서버 HTML 과 첫 그림은 빈 목록이라 하이드레이션이 어긋나지 않는다.
import { useEffect, useState } from "react";
import { FAVORITES_EVENT, loadFavorites, type FavoriteItem } from "@/components/FavoritesButton";

export function useFavorites(english: boolean): { items: FavoriteItem[]; /** 이 쪽을 보는 동안 바뀐 횟수 — 배지가 톡 튀는 때 */ ticks: number } {
  const [state, setState] = useState<{ items: FavoriteItem[]; ticks: number }>({ items: [], ticks: 0 });
  useEffect(() => {
    const read = () => loadFavorites().filter((item) => !english || /^\/en(?:\/|$)/.test(item.path));
    const refresh = () => setState((now) => ({ items: read(), ticks: now.ticks + 1 }));
    // 저장한 것이 없으면 그대로 둔다 — 거의 모든 방문자에게 머리글을 한 번 더 그리지 않는다
    const first = read();
    if (first.length) setState({ items: first, ticks: 0 });
    window.addEventListener(FAVORITES_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [english]);
  return state;
}
