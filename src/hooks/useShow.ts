"use client";

// 화면 밖에서 답이 바뀐 그림은 다시 보일 때 처음부터 한 번 보여 준다 (2026-12-27, 구역 D).
//
//   const box = useRef<HTMLDivElement>(null);
//   useShow(box, `${gross}/${net}`);          // 둘째 값이 바뀌면 "아직 못 본 답"이 된다
//
//  - 요소에 표시 둘만 달고 뗀다: 화면 밖 data-wait → 들어오면 2.6초 동안 data-show. 모습은 CSS 가 정한다(globals.css 의 구역 D).
//  - 서버 HTML 과 자바스크립트가 없는 화면, 이미 보고 있는 화면에서는 처음부터 다 그려진 모습 그대로다(있던 것이 사라졌다 나오지 않는다).
//  - 보고 있는 동안 값이 바뀌면 처음부터 다시 하지 않고 CSS 전환으로 이어진다. 동작 줄이기면 아무 표시도 달지 않는다.
import { useEffect, type RefObject } from "react";

export function useShow(ref: RefObject<HTMLElement | null>, answer: unknown) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      if (isIntersecting) observer.disconnect();
      if (isIntersecting && !el.hasAttribute("data-wait")) return;
      el.toggleAttribute("data-wait", !isIntersecting);
      el.toggleAttribute("data-show", isIntersecting);
      // 다 보여 준 뒤에는 표시를 뗀다 — 남겨 두면 그다음 바뀌는 것까지 처음 보여 줄 때의 박자를 따른다
      if (isIntersecting) timer = window.setTimeout(() => el.removeAttribute("data-show"), 2600);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(timer); el.removeAttribute("data-show"); };
  }, [ref, answer]);
}
