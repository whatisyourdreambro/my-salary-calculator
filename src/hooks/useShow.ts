"use client";

// 화면 밖에서 답이 바뀐 그림은 다시 보일 때 처음부터 한 번 보여 준다 (2026-12-27, 구역 D).
//
//   const box = useRef<HTMLDivElement>(null);
//   useShow(box, `${gross}/${net}`);          // 둘째 값이 바뀌면 "아직 못 본 답"이 된다
//
//  - 요소에 표시 둘만 달고 뗀다: 완전히 화면 밖이면 data-wait → 넉넉히 들어오면 2.6초 동안 data-show. 모습은 CSS 가 정한다(globals.css 의 구역 D).
//  - 서버 HTML 과 자바스크립트가 없는 화면, 이미 보고 있는 화면에서는 처음부터 다 그려진 모습 그대로다(있던 것이 사라졌다 나오지 않는다).
//  - 보고 있는 동안 값이 바뀌면 처음부터 다시 하지 않고 CSS 전환으로 이어진다. 동작 줄이기면 아무 표시도 달지 않는다.
import { useEffect, type RefObject } from "react";

export function useShow(ref: RefObject<HTMLElement | null>, answer: unknown) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const observer = new IntersectionObserver(([{ isIntersecting, intersectionRatio, intersectionRect }]) => {
      const waiting = el.hasAttribute("data-wait");
      if (!isIntersecting) { el.setAttribute("data-wait", ""); return; }
      // 조금이라도 보이고 있던 것은 그대로 둔다. 기다리던 것은 넉넉히(4할 또는 화면의 4할) 보일 때 시작한다
      if (waiting && intersectionRatio < 0.4 && intersectionRect.height < innerHeight * 0.4) return;
      observer.disconnect();
      if (!waiting) return;
      el.removeAttribute("data-wait");
      el.setAttribute("data-show", "");
      // 다 보여 준 뒤에는 표시를 뗀다 — 남겨 두면 그다음 바뀌는 것까지 처음 보여 줄 때의 박자를 따른다
      timer = window.setTimeout(() => el.removeAttribute("data-show"), 2600);
    }, { threshold: [0, 0.2, 0.4] });
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(timer); el.removeAttribute("data-show"); };
  }, [ref, answer]);
}
