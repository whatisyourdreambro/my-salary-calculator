"use client";

// 화면 밖에서 답이 바뀐 그림은 다시 보일 때 처음부터 한 번 보여 준다 (2026-12-27, 구역 D).
//
//   const box = useRef<HTMLDivElement>(null);
//   useShow(box, `${gross}/${net}`);          // 둘째 값이 바뀌면 "아직 못 본 답"이 된다
//
//  - 요소에 표시 둘만 달고 뗀다: 완전히 화면 밖이면 data-wait → 넉넉히 들어오면 2.6초 동안 data-show. 모습은 CSS 가 정한다(globals.css 의 구역 D).
//  - 서버 HTML 과 자바스크립트가 없는 화면, 이미 보고 있는 화면에서는 처음부터 다 그려진 모습 그대로다(있던 것이 사라졌다 나오지 않는다).
//  - 보고 있는 동안 값이 바뀌면 처음부터 다시 하지 않고 CSS 전환으로 이어진다. 동작 줄이기면 아무 표시도 달지 않는다.
//  - 조금만 걸친 채로 스크롤을 멈추면 잠깐 뒤에 그대로 시작한다. 종전에는 4할이 보일 때까지 금액 대신 "얼마일까요?"만 보인 채로 남았다(2026-12-29).
//  - 보여 주는 동안은 엔진에도 알려(hold) 아래에서 올라오는 카드까지 합쳐 열두 개를 넘지 않게 한다.
import { useEffect, type RefObject } from "react";
import { engine } from "@/lib/motion/engine";

/** 조금 걸친 채로 이만큼(ms) 머물면 시작한다 */
const LINGER = 700;
/** 돈다발·드럼·막대가 한꺼번에 움직이는 수와 그 시간(ms) */
const BUSY = 8;
const BUSY_MS = 1500;

export function useShow(ref: RefObject<HTMLElement | null>, answer: unknown) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let linger = 0;
    let busy = 0;
    const free = () => { if (busy) { clearTimeout(busy); busy = 0; engine.hold?.(-BUSY); } };
    const show = () => {
      observer.disconnect();
      clearTimeout(linger);
      el.removeAttribute("data-wait");
      el.setAttribute("data-show", "");
      if (engine.hold) { engine.hold(BUSY); busy = window.setTimeout(free, BUSY_MS); }
      // 다 보여 준 뒤에는 표시를 뗀다 — 남겨 두면 그다음 바뀌는 것까지 처음 보여 줄 때의 박자를 따른다
      timer = window.setTimeout(() => el.removeAttribute("data-show"), 2600);
    };
    const observer = new IntersectionObserver(([{ isIntersecting, intersectionRatio, intersectionRect }]) => {
      if (!isIntersecting) { clearTimeout(linger); linger = 0; el.setAttribute("data-wait", ""); return; }
      // 조금이라도 보이고 있던 것은 그대로 둔다. 기다리던 것은 넉넉히(4할 또는 화면의 4할) 보일 때 시작한다
      if (!el.hasAttribute("data-wait")) observer.disconnect();
      else if (intersectionRatio >= 0.4 || intersectionRect.height >= innerHeight * 0.4) show();
      else linger = linger || window.setTimeout(show, LINGER);
    }, { threshold: [0, 0.2, 0.4] });
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(linger); clearTimeout(timer); free(); el.removeAttribute("data-show"); };
  }, [ref, answer]);
}
