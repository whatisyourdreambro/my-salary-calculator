// 글을 읽는 동안 지금 어느 구역인지 따라간다 (2026-12-27). 가이드 쪽에서만, 쪽이 한가해진 뒤 받는다(components/guides/ReadingBar.tsx).
//
//  - 머리글 바로 아래의 목차 줄(44px)을 보일 때와 비킬 때를 정한다. 광고가 그 자리에 다가오면 먼저 비키고, 지나가면 돌아온다.
//    빠르게 밀수록 더 일찍 비키고, 한 번 비킨 줄은 멈춘 뒤에(또는 광고가 아주 멀 때) 나온다 — 두 광고 사이에서 깜박이지 않는다. 그래도 겹치게 되면 움직임 없이 그 자리에서 사라진다("cut") — 광고를 한 순간도 덮지 않는다.
//  - 목차(data-toc)에는 속성과 변수만 적는다: 읽는 곳 aria-current, 지나온 곳 data-read, 노선이 찬 데 --go(px).
//  - 스크롤이 멈추거나, 광고가 늦게 끼어들어 글 길이가 바뀌면 다시 본다.
import { adBoxes, calm, nearAd, rect } from "./core";

/** 목차 줄의 높이 / 광고와 떨어져 있어야 하는 거리(px) — 떠 있는 답(LivePill)과 같은 40px */
export const BAR = 44;
export const CLEAR = 40;
/** 빠르게 밀 때 더 일찍 비키는 거리: px/ms 마다, 많아야 */
const LEAD = 260;
const MOST = 320;
const REST_MS = 180;
/** 멈춘 뒤에 다시 나오려면 CLEAR 보다 이만큼 더 떨어져 있어야 한다 — 나오자마자 들어가지 않게(px) */
const AGAIN = 60;
/** 글의 끝이 머리글을 이만큼 지날 때까지 줄을 남겨 둔다 — "끝까지 읽었어요"가 보일 동안(px) */
const AFTER = 100;
/** 이 폭부터는 글 옆에 광고 칸이 있다 → 줄을 글의 폭에만 붙인다(px) */
const WIDE = 1024;

/** in 보인다 · out 위로 비킨다 · cut 바로 사라진다 */
export type BarState = "in" | "out" | "cut";
export interface Reading {
  /** 지금 읽는 구역(0부터, 첫 제목 앞이면 -1) */
  at: number;
  bar: BarState;
  /** 머리글의 아래 끝(px) — 줄이 붙는 자리 */
  top: number;
  /** 글의 끝까지 읽었다 */
  done: boolean;
  /** 넓은 화면에서 줄이 붙는 자리(px) — 글의 왼쪽 끝과 폭. 좁은 화면은 0, 0(화면 폭 그대로) */
  left: number;
  width: number;
}

/** 목차 하나에 지금 자리를 적는다. 접혀 있는 목차는 펼 때 다시 적는다 */
export function markStops(list: HTMLElement, at: number) {
  const links = Array.from(list.querySelectorAll("a"));
  links.forEach((link, i) => {
    link.toggleAttribute("data-read", i < at);
    if (i === at) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  const link = links[at];
  if (!list.clientHeight) return;
  list.style.setProperty("--go", (link ? link.offsetTop + 22 : 0) + "px");
  // 목차가 화면보다 길면 지금 자리가 보이게 목차만 민다(쪽은 그대로)
  const box = list.closest<HTMLElement>("[data-toc-scroll]");
  if (box && link && box.scrollHeight > box.clientHeight) {
    box.scrollTo({ top: rect(link).top - rect(box).top + box.scrollTop - box.clientHeight / 2, behavior: list.closest("dialog") || calm() ? "instant" : "smooth" });
  }
}

export function followReading(stops: readonly Element[], end: Element, tell: (now: Reading) => void, progress: (share: number) => void) {
  const header = document.querySelector("header");
  const lists = () => document.querySelectorAll<HTMLElement>("[data-toc]");
  let frame = 0;
  let timer = 0;
  let y = scrollY;
  let when = performance.now();
  let at = -2;
  let was: Reading | null = null;

  const look = () => {
    frame = 0;
    const now = performance.now();
    const passed = now - when;
    const moved = scrollY !== y;
    const speed = passed > REST_MS ? 0 : Math.abs(scrollY - y) / Math.max(16, passed);
    y = scrollY;
    when = now;
    const top = header ? rect(header).bottom : 0;
    const tops = stops.map((el) => rect(el).top);
    const finish = rect(end).top;
    // 쪽 안 이동은 제목을 화면 위 200px 께에 놓는다 → 읽는 줄은 그보다 아래
    const line = top + Math.max(150, innerHeight * 0.28);
    const here = tops.filter((t) => t <= line).length - 1;
    const column = innerWidth < WIDE ? null : rect(end.parentElement!);
    const left = column ? Math.round(column.left) : 0;
    const width = column ? Math.round(column.width) : 0;
    const box = { top: top - 2, bottom: top + BAR, left, right: column ? left + width : innerWidth };
    const ads = adBoxes();
    const inside = tops[0] < top + BAR && finish > top - AFTER;
    const done = finish <= line;
    // 빠를수록 위아래로만 멀리 본다 — 옆 칸의 광고는 아무리 빨라도 줄에 다가오지 않는다
    const room = was && was.bar === "in" ? Math.min(MOST, speed * LEAD) : moved ? MOST : AGAIN;
    const next: BarState = nearAd(box, ads, 0) ? "cut" : inside && !nearAd({ ...box, top: box.top - room, bottom: box.bottom + room }, ads, CLEAR) ? "in" : "out";
    progress(Math.min(1, Math.max(0, (line - tops[0]) / Math.max(1, finish - tops[0]))));
    if (here !== at) lists().forEach((list) => markStops(list, here));
    at = here;
    const state: Reading = { at, bar: next, top, done, left, width };
    if (!was || (Object.keys(state) as (keyof Reading)[]).some((key) => state[key] !== was![key])) tell(state);
    was = state;
    clearTimeout(timer);
    if (moved) timer = window.setTimeout(look, REST_MS + 20);
  };
  const ask = () => { frame = frame || requestAnimationFrame(look); };
  // 접힌 목차를 펴면 그때 자리를 잰다
  const opened = (event: Event) => {
    const list = event.target instanceof Element && event.target.querySelector<HTMLElement>("[data-toc]");
    if (list) markStops(list, at);
  };
  const size = "ResizeObserver" in window ? new ResizeObserver(ask) : null;
  if (size) size.observe(end.parentElement!);
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  document.addEventListener("toggle", opened, true);
  look();
  return () => {
    if (size) size.disconnect();
    removeEventListener("scroll", ask);
    removeEventListener("resize", ask);
    document.removeEventListener("toggle", opened, true);
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  };
}
