// 누른 것이 답한다 — 단추·링크·칩의 되돌아오는 움직임, 고른 표시가 옆 칸으로 미끄러지기, 쪽 안 부드러운 이동 (2026-12-26).
import { AD, adBoxes, calm, EASE, move, MS, SPRING } from "./core";

const PRESS = "a[href],button,summary,[role=button],[role=tab],label.ms-tab";
const PICK = "[role=tab],[aria-pressed],label[data-state]";
const PICKED = "[aria-selected=true],[aria-pressed=true],[data-state=active]";

/** 누른 만큼 눌렸다가 튕겨 돌아온다. 빠르게 톡 친 것도 눈에 보인다 */
export function press(target: Element) {
  const el = target.closest(PRESS);
  if (!el || el.closest(AD) || el.matches(":disabled,[aria-disabled=true]")) return;
  const { width } = el.getBoundingClientRect();
  move(el, { scale: [width > 260 ? "0.985" : width > 110 ? "0.97" : "0.93", "none"] }, MS.press, { easing: SPRING });
}

let pending: Element | null = null;
/**
 * 하나만 고르는 단추 묶음에서 색칠이 앞 단추에서 새 단추로 건너간다.
 * 새 요소를 넣지 않는다 — 두 단추의 배경을 그 방향으로 밀 뿐이라 글자·자리는 그대로다.
 */
export function slide(target: Element) {
  const next = target.closest(PICK);
  const prev = next && pending !== next && Array.from(next.parentElement?.children ?? []).find((el) => el !== next && el.matches(PICKED));
  if (!next || !prev || next.matches(PICKED) || calm()) return;
  pending = next;
  const look = (el: Element) => {
    const { backgroundColor, color } = getComputedStyle(el);
    return [backgroundColor, color];
  };
  const [fill, ink] = look(prev);
  // 리액트가 고른 것을 바꾼 뒤, 화면을 그리기 전
  requestAnimationFrame(() => {
    pending = null;
    if (!next.matches(PICKED) || prev.matches(PICKED) || /, 0\)$|transparent/.test(fill)) return;
    // 고르지 않은 단추의 색은 방금 물러난 단추에서 읽는다(누른 단추는 손가락 밑이라 :hover 색일 수 있다). 색 전환이 끝난 값으로
    const { style } = prev as HTMLElement;
    const kept = style.transition;
    style.transition = "none";
    const [bare, dim] = look(prev);
    style.transition = kept;
    const a = prev.getBoundingClientRect();
    const b = next.getBoundingClientRect();
    const across = Math.abs(b.left - a.left) >= Math.abs(b.top - a.top);
    const away = (r: DOMRect, sign: number) => (across ? `${sign * Math.sign(b.left - a.left) * r.width}px 0px` : `0px ${sign * Math.sign(b.top - a.top) * r.height}px`);
    const paint = `linear-gradient(${fill},${fill})`;
    const pass = (el: Element, from: string, to: string, color: string[]) =>
      move(el, { backgroundColor: [bare, bare], backgroundImage: [paint, paint], backgroundRepeat: ["no-repeat", "no-repeat"], backgroundPosition: [from, to], color }, MS.slide, { easing: EASE });
    pass(next, away(b, -1), "0px 0px", [dim, ink]);
    pass(prev, "0px 0px", away(a, 1), [ink, dim]);
  });
}

/**
 * 쪽 안 링크(#자리)는 미끄러져 간다. 이동 자체는 브라우저가 하고, 그동안만 부드럽게 바꾼다.
 * 멀거나, 아직 부르지 않은 광고(화면 아래 200px 밖)를 지나쳐야 하면 종전처럼 바로 간다 — 스쳐 지나가는 광고가 생기지 않게.
 */
export function jump(link: HTMLAnchorElement) {
  const goal = link.hash && link.pathname === location.pathname && link.search === location.search && document.getElementById(decodeURIComponent(link.hash.slice(1)));
  if (!goal || calm()) return;
  const { top } = goal.getBoundingClientRect();
  const reach = window.innerHeight + 200;
  if (Math.abs(top) > window.innerHeight * 5 || adBoxes().some((ad) => (top > 0 ? ad.top > reach && ad.top < top : ad.bottom < -200 && ad.bottom > top))) return;
  const root = document.documentElement;
  const done = () => { root.style.scrollBehavior = ""; };
  root.style.scrollBehavior = "smooth";
  window.addEventListener("scrollend", done, { once: true });
  setTimeout(done, 1200);
}
