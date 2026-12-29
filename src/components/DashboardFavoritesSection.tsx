// src/components/DashboardFavoritesSection.tsx
//
// /dashboard에서 사용자의 즐겨찾기를 표시.
// FavoritesButton.tsx가 저장한 localStorage(msy_favorites) 데이터 표시.
//
// 2026-12-27: 지우면 남은 카드가 제자리로 미끄러지고, 잘못 지웠으면 제목 줄의 "되돌리기"로 살린다.

"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "@/components/AppLink";
import { ChevronRight, RotateCcw, Star, Trash2 } from "lucide-react";
import { flip } from "@/lib/motion/flip";
import {
  loadFavorites,
  saveFavorites,
  type FavoriteItem,
} from "./FavoritesButton";

export default function DashboardFavoritesSection() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  /** 방금 지우기 전의 목록 — 되돌리기용. 다른 것을 지우면 새로 바뀐다 */
  const [before, setBefore] = useState<FavoriteItem[] | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  const change = (next: FavoriteItem[], undo: FavoriteItem[] | null) => {
    if (!saveFavorites(next)) return;
    flip(grid.current, () => flushSync(() => {
      setFavorites(next);
      setBefore(undo);
    }));
  };

  if (favorites.length === 0 && !before) return null;

  return (
    <section>
      <div className="flex items-center justify-between gap-3 mb-4 px-2">
        <h2 className="text-lg font-black text-navy flex items-center gap-2">
          <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          내 즐겨찾기 ({favorites.length})
        </h2>
        {before ? (
          <button
            type="button"
            onClick={() => change(before, null)}
            data-ms-enter="new"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-link hover:bg-secondary"
          >
            <RotateCcw size={15} aria-hidden="true" />
            되돌리기
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              // 한 번 눌러 전부 지워지지 않게 확인하고, saveFavorites 로 저장해 머리글 배지·별 단추도 같은 탭에서 바로 갱신
              if (!window.confirm(`즐겨찾기 ${favorites.length}개를 모두 삭제할까요?`)) return;
              change([], favorites);
            }}
            className="min-h-11 rounded-xl px-3 text-sm text-muted-foreground hover:bg-secondary hover:text-red-600 transition-colors"
          >
            전체 삭제
          </button>
        )}
      </div>
      <p className="sr-only" role="status">{before ? "즐겨찾기를 삭제했습니다. 되돌리기를 누르면 다시 나타납니다." : ""}</p>
      <div ref={grid} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {favorites
          .slice()
          .sort(
            (a, b) =>
              new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
          )
          .map((fav) => (
            <div
              key={fav.path}
              className="flex items-center rounded-2xl border border-canvas-200 bg-white pr-2 transition-colors hover:border-amber-300"
            >
              <Link href={fav.path} className="group flex min-h-[4.25rem] min-w-0 flex-1 items-center gap-3 rounded-2xl py-3 pl-4 no-underline">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400 flex-shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-bold text-navy group-hover:text-electric">{fav.title || fav.path}</span>
                  <span className="mt-0.5 block text-xs text-faint-blue">{new Date(fav.addedAt).toLocaleDateString("ko-KR")} 추가</span>
                </span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-faint-blue" />
              </Link>
              <button
                type="button"
                onClick={() => change(favorites.filter((f) => f.path !== fav.path), favorites)}
                aria-label={`${fav.title || fav.path} 즐겨찾기 해제`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-faint-blue transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
      </div>
    </section>
  );
}
