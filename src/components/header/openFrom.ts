// 창(검색·전체 메뉴)이 누른 단추에서 펼쳐지고 그리로 접히게, 단추 가운데의 자리를 창에 적어 둔다 (2026-12-27).
// 움직임은 globals.css 의 [data-ms-unfold] 가 맡는다. 단추가 보이지 않으면(닫힌 메뉴 안) 화면 오른쪽 위에서 펼친다.
export function openFrom(dialog: HTMLElement | null, from: Element | null | undefined) {
  if (!dialog) return;
  const r = from?.getBoundingClientRect();
  const seen = r && r.width > 0;
  dialog.style.setProperty("--x", `${Math.round(seen ? r.left + r.width / 2 : window.innerWidth - 38)}px`);
  dialog.style.setProperty("--y", `${Math.round(seen ? r.top + r.height / 2 : 38)}px`);
}

/** 어디서든 머리글 검색을 연다 — 전체 메뉴의 찾기 칸, 없는 쪽(404)의 단추. from 에서 펼쳐지고, query 를 미리 채운다 */
export const SEARCH_EVENT = "msy:search";
export interface SearchRequest {
  from?: Element | null;
  query?: string;
}
export const openSearch = (request: SearchRequest = {}) => window.dispatchEvent(new CustomEvent<SearchRequest>(SEARCH_EVENT, { detail: request }));
