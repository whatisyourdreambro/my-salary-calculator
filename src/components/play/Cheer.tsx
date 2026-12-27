"use client";

// 결과가 나온 순간 한 번 터지는 색종이 — 결과 카드의 얼굴(아이콘·점수) 안에 둔다. 광고 가까이에서는 burst 가 스스로 터지지 않는다.
// 노는 동안에는 쓰지 않는다. 코드는 결과가 나온 뒤에 받는다.
import { useEffect, useRef } from "react";

export default function Cheer({ after = 420, reach }: { after?: number; reach?: number }) {
  const here = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      import("@/lib/motion/burst").then(({ burst }) => burst(here.current, reach), () => { /* 색종이가 없어도 결과는 그대로다 */ });
    }, after);
    return () => clearTimeout(timer);
  }, [after, reach]);
  return <span ref={here} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}
