// 스크롤로 처음 들어오는 카드·줄·막대·선·숫자가 부드럽게 자리 잡는다 (2026-12-26).
//
//  - 쪽을 연 순간 이미 보이는 것은 건드리지 않는다. 화면 아래에서 올라오는 것만, 한 번씩.
//  - 움직이기 전 모습(투명·아래로 18px)은 아직 화면에 없을 때만 준다. 스크롤이 멈추면 바로 원래 모습으로 돌려놓는다
//    → 가만히 있는 쪽은 언제나 글이 다 보인다(검색 로봇·인쇄·글 찾기·자바스크립트 없는 화면 포함).
//  - 빨리 훑어 내려갈 때는 움직이지 않는다.
//  - 광고, 광고를 품은 것, 광고의 이웃(32px)은 고르지 않는다. DOM 과 클래스는 바꾸지 않는다(자동광고가 CSS 경로로 자리를 기억한다).
import { adBoxes, holdsAd, MAX_RUNNING, move, MS, nearAd, RISE, ROW_RISE, runningCount, STAGGER } from "./core";
import { canRoll, roll } from "./roll";

const MAIN = "main-content";
const BAR = "[data-ms-bar]";
const DRAW = "[data-ms-draw]";
/** AnimatedNumber 는 표시 없이도 처음 보일 때 한 번 올라간다 */
const COUNT = "[data-ms-count],[data-ms-number]";
const ROW = "tbody>tr,dl>div,li";
const CARD =
  "[data-ms-reveal],.ms-rise-list>*,.ms-surface,.ms-panel,.duotone-card,details,figure,article,a[class*='rounded-'],section[class*='rounded-'],div[class*='rounded-2xl'],div[class*='rounded-3xl'],div[class*='rounded-xl']";
/** 읽는 글 속 목록과 "그대로 두라"고 적은 곳은 움직이지 않는다 */
const STILL = "[data-ms-still],.prose li";
const SHUT = "details:not([open])";

/** 이보다 빨리(px/ms) 내려가면 훑는 중으로 본다 */
export const SKIM = 2.4;
/** 화면 아래 이만큼 안에 오면 준비한다 / 스크롤이 이만큼 조용하면 멈춘 것으로 본다 */
const APPROACH = 260;
const REST_MS = 160;
/** 한 번에 지켜보는 개수 — 카드가 430장인 쪽에서도 스크롤마다 드는 일이 같다 */
const WINDOW = 48;

/** 옮기는 동안 기준이 바뀌어 안의 것이 튈 수 있다 — 바깥을 기준으로 놓인 absolute, 화면에 고정된 fixed */
const loose = (el: Element) =>
  !!el.querySelector(".fixed") || Array.from(el.querySelectorAll<HTMLElement>(".absolute")).some((child) => child.offsetParent && !el.contains(child.offsetParent));

type Ready = { top: number; left: number; go: (delay: number) => void; off: () => void };

export function startReveal() {
  let queue: Element[] = [];
  let next = 0;
  let watching = 0;
  let y = window.scrollY;
  let at = performance.now();
  let speed = 0;
  let height = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const seen = new WeakSet<Element>();
  const waiting = new Set<Element>();
  const ready = new Map<Element, Ready>();
  /** 지금 움직이는 카드·줄 — 그 안의 카드·줄은 따로 움직이지 않는다 */
  const live = new Set<Element>();

  const near = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect: r } of entries) {
      if (isIntersecting && r.top >= window.innerHeight) waiting.add(target);
      else if (isIntersecting || r.bottom < 0) drop(target);
      else waiting.delete(target);
    }
    feed();
  }, { rootMargin: `0px 0px ${APPROACH}px 0px` });

  function feed() {
    for (; watching < WINDOW && next < queue.length; next++) {
      if (seen.has(queue[next])) continue;
      near.observe(queue[next]);
      watching++;
    }
  }
  /** 다시 보지 않는다 */
  function drop(el: Element) {
    waiting.delete(el);
    if (seen.has(el)) return;
    seen.add(el);
    near.unobserve(el);
    watching--;
  }
  /** 아직 화면 아래에 있는 것만 위에서 아래 순서로 줄 세운다 */
  function line(list: Iterable<Element>) {
    const bottom = window.innerHeight;
    near.disconnect();
    waiting.clear();
    watching = next = 0;
    queue = Array.from(list).filter((el) => !seen.has(el) && el.getBoundingClientRect().top >= bottom);
    feed();
  }

  /** 움직일 준비 — 화면 아래에 있는 동안 첫 모습으로 멈춰 둔다. 움직이면 안 되는 것은 null */
  function prepare(el: Element, r: DOMRect, ads: DOMRect[]): Omit<Ready, "top" | "left"> | null {
    if (!r.height || holdsAd(el) || nearAd(r, ads)) return null;
    const whole = !el.matches(`${BAR},${DRAW},${COUNT}`);
    if (whole) {
      if (r.height > window.innerHeight * 0.8 || el.contains(document.activeElement)) return null;
      for (let p = el.parentElement; p && p.id !== MAIN; p = p.parentElement) if (live.has(p) || ready.has(p)) return null;
      if (loose(el) || /fixed|sticky/.test(getComputedStyle(el).position) || el.getAnimations?.().length) return null;
      // 두 줄짜리 카드 묶음의 아랫줄이 광고 이웃이면 윗줄도 함께 가만히 둔다 — 아랫줄만 먼저 또렷한 어색한 순간이 없게
      const group = el.parentElement!;
      const g = group.getBoundingClientRect();
      if (g.height <= r.height * 2.6 && !holdsAd(group) && nearAd(g, ads)) return null;
    }
    if (el.matches(COUNT)) {
      const node = el.firstChild;
      const text = node?.nodeValue ?? "";
      const look = getComputedStyle(el);
      const block = look.display === "inline" ? el.parentElement! : el;
      // 한 줄짜리만 센다. 세는 동안 줄바꿈을 막고 숫자 폭을 같게, 상자 폭은 지금 그대로 두어 옆과 아래가 움직이지 않는다
      const even = look.fontVariantNumeric.includes("tabular");
      if (el.childNodes.length !== 1 || !canRoll(text) || block.clientHeight > parseFloat(look.fontSize) * 2.4 || (!even && /inline|table/.test(look.display))) return null;
      const { style } = el as HTMLElement;
      return {
        go: () => {
          if (node!.nodeValue !== text) return;
          if (!even) style.width = `${r.width}px`;
          style.whiteSpace = "nowrap";
          style.fontVariantNumeric = "tabular-nums";
          roll(node as Text, text, null, MS.count, false, () => { style.width = style.whiteSpace = style.fontVariantNumeric = ""; });
        },
        off: () => {},
      };
    }
    const row = el.matches(ROW);
    const length = el.matches(DRAW) ? (el as SVGGeometryElement).getTotalLength?.() || 1 : 0;
    const animation = el.matches(BAR)
      ? move(el, { scale: [el.getAttribute("data-ms-bar") === "y" ? "1 0" : "0 1", "none"] }, MS.grow)
      : length
        ? move(el, { strokeDasharray: [`${length}`, `${length}`], strokeDashoffset: [`${length}`, "0"] }, MS.grow)
        : move(el, { opacity: [0, 1], translate: [`0 ${row ? ROW_RISE : RISE}px`, "none"] }, row ? MS.row : MS.enter);
    if (!animation) return null;
    animation.pause();
    return {
      go: (delay) => {
        if (delay) animation.effect?.updateTiming({ delay });
        animation.play();
        if (!whole) return;
        live.add(el);
        animation.finished.catch(() => {}).then(() => live.delete(el));
      },
      off: () => animation.cancel(),
    };
  }

  function scroll() {
    const now = performance.now();
    const top = window.scrollY;
    const passed = now - at;
    const v = (top - y) / Math.max(passed, 8);
    speed = passed > REST_MS ? 0 : speed * 0.3 + v * 0.7;
    y = top;
    at = now;
    clearTimeout(timer);
    timer = setTimeout(rest, REST_MS);
    if (Math.abs(speed) > SKIM) { release(); return; }

    // 1) 곧 들어올 것을 준비한다(자리 읽기는 한 번에, 광고 자리도 한 번만)
    const fresh = v > 0 ? Array.from(waiting).filter((el) => !ready.has(el)) : [];
    if (fresh.length) {
      const ads = adBoxes();
      for (const [el, r] of fresh.map((el) => [el, el.getBoundingClientRect()] as const)) {
        // 자리가 다 찼으면 다음 스크롤에서 다시 본다(두 자리는 누른 것의 몫으로 남긴다)
        if (r.top >= window.innerHeight && runningCount() >= MAX_RUNNING - 2) continue;
        const plan = r.top >= window.innerHeight ? prepare(el, r, ads) : null;
        if (plan) ready.set(el, { ...plan, top: r.top + top, left: r.left });
        else drop(el);
      }
    }
    // 2) 화면에 닿은 것을 위에서 아래, 왼쪽에서 오른쪽 차례로 움직인다
    const edge = top + window.innerHeight;
    Array.from(ready).filter(([, item]) => item.top < edge).sort(([, a], [, b]) => a.top - b.top || a.left - b.left)
      .forEach(([el, item], i) => {
        ready.delete(el);
        drop(el);
        item.go(Math.min(i, 6) * STAGGER);
      });
    feed();
  }
  /** 사이트 안에서 새 쪽으로 넘어왔다 — 첫 화면의 제목과 앞 카드 셋이 한 번 올라오고(글은 처음부터 보인다), 나머지는 다시 줄 세운다 */
  function arrive() {
    const ads = adBoxes();
    const first: Element[] = [];
    for (const el of document.getElementById(MAIN)?.querySelectorAll(`h1,${CARD}`) ?? []) {
      const r = el.getBoundingClientRect();
      if (r.top >= window.innerHeight || first.length > 3) break;
      if (r.height && r.top >= 0 && r.height < window.innerHeight * 0.8 && !el.closest("[data-ms-enter]") && !first.some((up) => up.contains(el)) && !loose(el) && !holdsAd(el) && !nearAd(r, ads)) first.push(el);
    }
    first.forEach((el, i) => move(el, { translate: [`0 ${RISE}px`, "none"] }, MS.enter, { delay: i * STAGGER }));
    scan();
  }
  /** 기다리던 것을 원래 모습으로 돌려놓는다 */
  function release() {
    for (const item of ready.values()) item.off();
    ready.clear();
  }
  function rest() {
    speed = 0;
    release();
    // 늦게 그려진 칸·"더 보기"로 쪽이 길어졌으면 새로 찾고, 훌쩍 건너뛰어 지켜보던 것들이 모두 지나갔으면 지금 자리 아래부터 다시 센다
    const last = queue[next - 1];
    if (Math.abs(document.body.scrollHeight - height) > window.innerHeight / 2) scan();
    else if (last && next < queue.length && last.getBoundingClientRect().top < window.innerHeight) line(queue);
  }
  /** 쪽이 바뀌었거나 큰 덩어리가 새로 생겼을 때 다시 줄 세운다 */
  function scan() {
    release();
    height = document.body.scrollHeight;
    const main = document.getElementById(MAIN);
    line(main ? Array.from(main.querySelectorAll([BAR, DRAW, COUNT, CARD, ROW].join())).filter((el) => !el.closest(STILL) && !el.parentElement?.closest(SHUT)) : []);
  }

  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("beforeprint", release);
  return {
    scan,
    arrive,
    stop() {
      clearTimeout(timer);
      release();
      near.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("beforeprint", release);
    },
  };
}
