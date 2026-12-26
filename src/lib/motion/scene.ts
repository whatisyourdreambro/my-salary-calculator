// 여러 조각이 차례로 움직이는 장면 — 계단이 솟고, 두 막대가 달리고, 순위 막대가 하나씩 뻗는다 (2026-12-27).
// 모든 쪽에 실리는 엔진(runtime.ts)이 아니라, 쓰는 쪽에서만 불러온다(src/components/motion/Scenes.tsx).
//
//   <li data-ms-scene=""> … <i data-ms-run="" /> … <span data-ms-late=""> … <b data-ms-tally="600">+1,500만원</b> … </li>
//
//  - 서버 HTML 은 끝난 모습이다(data-ms-scene=""). 화면 아래에서 다가올 때만 첫 모습("wait")으로 두었다가, 절반 넘게 보이면 움직인다("go").
//    무엇이 어떻게 움직이는지는 globals.css 의 [data-ms-run]·[data-ms-climb]·[data-ms-late] 가 정한다. 숫자(data-ms-tally)는 엔진의 roll 이 센다.
//  - 쪽을 열 때 벌써 보이는 것은 건드리지 않는다. 첫 화면에 걸치는 장면은 HTML 에 "load" 로 적어 CSS 가 첫 그림부터 움직인다.
//  - 광고를 품었거나 40px 안쪽이면 그대로 둔다. 동작 줄이기면 아무것도 하지 않는다. 한꺼번에 움직이는 조각은 12개까지, 넘치면 끝난 모습 그대로다.
import { AD_GAP, adBoxes, calm, holdsAd, MAX_RUNNING, nearAd, rect } from "./core";
import { engine } from "./engine";

const NAME = "data-ms-scene";
/** 다가오면 준비하는 거리 / 높이의 이만큼이 보이면 시작한다 / 장면 하나가 끝나기까지 넉넉한 시간 */
const APPROACH = "0px 0px 240px 0px";
const ENOUGH = 0.5;
const LASTS = 1700;
/** 보이는 넓이가 열에 하나씩 늘 때마다 알린다. 넓이로 정하지 않는 까닭: 옆으로 미는 표의 줄은 320px 화면에서 넓이의 절반이 늘 밖에 있다 */
const TENTHS = Array.from({ length: 10 }, (_, i) => (i + 1) / 10);

export function watchScenes(root: ParentNode): () => void {
  if (calm() || typeof IntersectionObserver === "undefined") return () => {};
  const waiting = new Set<Element>();
  const timers = new Set<number>();
  let running = 0;
  const put = (el: Element, state: string) => el.setAttribute(NAME, state);
  const after = (ms: number, run: () => void) => {
    const timer = window.setTimeout(() => { timers.delete(timer); run(); }, ms);
    timers.add(timer);
  };
  /** 기다리던 것을 끝난 모습으로 돌려놓는다 — 인쇄할 때, 다른 쪽으로 넘어갈 때 */
  const settle = () => {
    waiting.forEach((el) => put(el, ""));
    waiting.clear();
  };

  const seen = new IntersectionObserver((entries) => {
    entries.forEach(({ target, boundingClientRect, intersectionRect }) => {
      // 화면보다 긴 것은 화면의 절반이 찼을 때
      if (intersectionRect.height < ENOUGH * Math.min(boundingClientRect.height, innerHeight)) return;
      seen.unobserve(target);
      if (!waiting.delete(target)) return;
      const pieces = target.querySelectorAll("[data-ms-run],[data-ms-climb],[data-ms-late]").length;
      if (running + pieces > MAX_RUNNING) return put(target, "");
      running += pieces;
      after(LASTS, () => { running -= pieces; });
      put(target, "go");
      target.querySelectorAll("[data-ms-tally]").forEach((el) => {
        const node = el.firstChild;
        if (node instanceof Text) after(Number(el.getAttribute("data-ms-tally")), () => engine.roll && engine.roll(node, node.nodeValue!, null, 700, false, () => {}));
      });
    });
  }, { threshold: TENTHS });

  const near = new IntersectionObserver((entries) => {
    const coming = entries.filter((entry) => entry.isIntersecting);
    if (!coming.length) return;
    const ads = adBoxes();
    coming.forEach(({ target }) => {
      near.unobserve(target);
      const r = rect(target);
      if (r.top < innerHeight || holdsAd(target) || nearAd(r, ads, AD_GAP)) return;
      put(target, "wait");
      waiting.add(target);
      seen.observe(target);
    });
  }, { rootMargin: APPROACH });

  root.querySelectorAll(`[${NAME}]`).forEach((el) => near.observe(el));
  addEventListener("beforeprint", settle);
  return () => {
    near.disconnect();
    seen.disconnect();
    removeEventListener("beforeprint", settle);
    timers.forEach((timer) => clearTimeout(timer));
    settle();
  };
}
