// 여러 조각이 차례로 움직이는 장면 — 계단이 솟고, 두 막대가 달리고, 순위 막대가 하나씩 뻗는다 (2026-12-27).
// 모든 쪽에 실리는 엔진(runtime.ts)이 아니라, 쓰는 쪽에서만 불러온다(src/components/motion/Scenes.tsx).
//
//   <li data-ms-scene=""> … <i data-ms-run="" /> … <span data-ms-late=""> … <b data-ms-tally="600">+1,500만원</b> … </li>
//
//  - 서버 HTML 은 끝난 모습이다(data-ms-scene=""). 화면 아래에서 다가올 때만 첫 모습("wait")으로 두었다가, 절반 넘게 보이면 움직인다("go").
//    조금만 걸친 채로 멈춰 있으면 잠깐 뒤에 그대로 시작한다(빈 그림 앞에 머무는 일이 없게, 2026-12-29).
//    무엇이 어떻게 움직이는지는 globals.css 의 [data-ms-run]·[data-ms-climb]·[data-ms-late] 가 정한다. 숫자(data-ms-tally)는 엔진의 roll 이 센다.
//  - 쪽을 열 때 벌써 보이는 것은 건드리지 않는다. 첫 화면에 걸치는 장면은 HTML 에 "load" 로 적어 CSS 가 첫 그림부터 움직인다.
//  - 광고를 품었거나 40px 안쪽이면 그대로 둔다. 동작 줄이기면 아무것도 하지 않는다.
//  - 한꺼번에 움직이는 것은 엔진의 것까지 합쳐 12개다(core.ts 의 같은 셈에 넣고, 조각이 정말 끝날 때 뺀다).
//    조각이 셋 이상인 큰 장면(직급 계단·연봉표)은 다가올 때 자리를 맡아 두고, 앞의 카드들이 자리 잡을 때까지 잠깐 기다렸다 시작한다.
//    작은 것(표의 한 줄)은 자리가 모자라면 끝난 모습 그대로다.
//  - 글 속의 형광펜은 <strong data-ms-pen=""> 하나로 충분하다(장면 표시 없이). 화면에 들어오면 왼쪽에서 오른쪽으로 그어진다.
//  - data-ms-peek 을 단 상자는 옆으로 더 있으면 한 번 40px 밀렸다 돌아온다 — 손으로 미는 것과 같은 스크롤이라 붙어 있는 칸도 휴대폰의 스크롤 막대도 제대로 보인다.
import { AD_GAP, adBoxes, calm, hold, holdsAd, MAX_RUNNING, nearAd, rect, runningCount } from "./core";
import { engine } from "./engine";

const NAME = "data-ms-scene";
const PIECES = "[data-ms-run],[data-ms-climb],[data-ms-late],[data-ms-pen]";
/** 다가오면 준비하는 거리 / 높이의 이만큼이 보이면 시작한다 */
const APPROACH = "0px 0px 240px 0px";
const ENOUGH = 0.5;
/** 절반이 안 되게 걸친 채로 이만큼(ms) 머물면 시작한다 */
const LINGER = 700;
/** 보이는 넓이가 열에 하나씩 늘 때마다 알린다. 넓이로 정하지 않는 까닭: 옆으로 미는 표의 줄은 320px 화면에서 넓이의 절반이 늘 밖에 있다 */
const TENTHS = Array.from({ length: 10 }, (_, i) => (i + 1) / 10);
/** 자리를 맡아 두는 큰 장면 / 자리가 날 때까지 다시 보는 간격과 횟수 */
const BIG = 3;
const AGAIN = 90;
const TRIES = 9;
/** 표를 옆으로 밀어 보이는 거리 */
const PEEK = 40;

/** 형광펜(data-ms-pen)은 장면이자 조각이다 — 글 속의 태그 하나에 표시도 하나만 단다 */
const count = (el: Element) => el.querySelectorAll(PIECES).length + Number(el.hasAttribute("data-ms-pen"));
/** 셈에 넣은 조각을 다 끝나거나 사라졌을 때 뺀다 */
function track(el: Element, pieces: number) {
  const free = () => hold(-pieces);
  Promise.all(el.getAnimations({ subtree: true }).map((animation) => animation.finished)).then(free, free);
}

export function watchScenes(root: ParentNode): () => void {
  if (calm() || typeof IntersectionObserver === "undefined" || !Element.prototype.getAnimations) return () => {};
  /** 기다리는 장면과 그 장면이 맡아 둔 자리, 맡아 둔 자리의 합 */
  const waiting = new Map<Element, number>();
  let reserved = 0;
  const reserve = (pieces: number) => {
    reserved += pieces;
    hold(pieces);
  };
  const timers = new Set<number>();
  const put = (el: Element, state: string) => el.setAttribute(NAME, state);
  const after = (ms: number, run: () => void) => {
    const timer = window.setTimeout(() => { timers.delete(timer); run(); }, ms);
    timers.add(timer);
  };
  /** 기다리던 것을 끝난 모습으로 돌려놓는다 — 인쇄할 때, 다른 쪽으로 넘어갈 때 */
  const settle = () => waiting.forEach((_, el) => leave(el));
  const leave = (el: Element) => {
    put(el, "");
    seen.unobserve(el);
    reserve(-waiting.get(el)!);
    waiting.delete(el);
  };
  /** 막대가 다 달린 뒤에. 그사이 손으로 밀었으면 그대로 둔다 */
  const peek = (box: Element) => after(1200, () => {
    if (box.scrollLeft || box.scrollWidth - box.clientWidth < PEEK) return;
    box.scrollTo({ left: PEEK, behavior: "smooth" });
    after(700, () => { if (Math.abs(box.scrollLeft - PEEK) < 3) box.scrollTo({ left: 0, behavior: "smooth" }); });
  });

  const start = (el: Element, tries: number) => {
    const held = waiting.get(el);
    if (held === undefined) return;
    const pieces = count(el);
    // 큰 장면은 정말 움직이고 있는 것에만 자리를 내주고(맡아 둔 자리끼리 서로 막지 않는다), 작은 것은 맡아 둔 자리에도 내준다
    if (runningCount() - (held ? reserved : 0) + pieces > MAX_RUNNING) {
      if (held && tries) after(AGAIN, () => start(el, tries - 1));
      else leave(el);
      return;
    }
    waiting.delete(el);
    near.unobserve(el);
    reserve(-held);
    hold(pieces);
    put(el, "go");
    track(el, pieces);
    if (el.hasAttribute("data-ms-peek")) peek(el);
    el.querySelectorAll("[data-ms-tally]").forEach((number) => {
      const node = number.firstChild;
      if (node instanceof Text) after(Number(number.getAttribute("data-ms-tally")), () => engine.roll && engine.roll(node, node.nodeValue!, null, 700, false, () => {}));
    });
  };

  const lingering = new WeakSet<Element>();
  const linger = (el: Element) => {
    if (lingering.has(el)) return;
    lingering.add(el);
    after(LINGER, () => {
      lingering.delete(el);
      const r = rect(el);
      if (!waiting.has(el) || r.top >= innerHeight || r.bottom <= 0) return;
      seen.unobserve(el);
      start(el, TRIES);
    });
  };
  const seen = new IntersectionObserver((entries) => {
    entries.forEach(({ target, boundingClientRect, intersectionRect }) => {
      // 화면보다 긴 것은 화면의 절반이 찼을 때
      if (intersectionRect.height < ENOUGH * Math.min(boundingClientRect.height, innerHeight)) {
        if (intersectionRect.height) linger(target);
        return;
      }
      seen.unobserve(target);
      start(target, TRIES);
    });
  }, { threshold: TENTHS });

  const near = new IntersectionObserver((entries) => {
    const ads = entries.some((entry) => entry.isIntersecting) ? adBoxes() : [];
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) {
        // 보이지 않은 채 휙 지나갔거나 다시 멀어졌다 — 맡아 둔 자리를 돌려준다. 아래로 멀어진 것은 다음에 다가올 때 다시 준비한다
        if (waiting.has(target)) leave(target);
        return;
      }
      const r = rect(target);
      if (r.top < innerHeight || holdsAd(target) || nearAd(r, ads, AD_GAP)) return near.unobserve(target);
      const pieces = count(target);
      const held = pieces >= BIG ? pieces : 0;
      put(target, "wait");
      waiting.set(target, held);
      reserve(held);
      seen.observe(target);
    });
  }, { rootMargin: APPROACH });

  root.querySelectorAll(`[${NAME}],[data-ms-pen]`).forEach((el) => {
    // 첫 그림부터 CSS 로 움직이는 장면도 끝날 때까지 셈에 든다
    if (el.getAttribute(NAME) !== "load") return near.observe(el);
    hold(count(el));
    track(el, count(el));
  });
  addEventListener("beforeprint", settle);
  return () => {
    near.disconnect();
    seen.disconnect();
    removeEventListener("beforeprint", settle);
    timers.forEach((timer) => clearTimeout(timer));
    settle();
  };
}
