// 쪽이 한가해지거나 방문자가 처음 만지거나 스크롤할 때 한 번 부른다 (2026-12-27). 돌려주는 함수로 그만둔다. 나중에 받아도 되는 조각용.
const FIRST = ["pointerdown", "scroll", "keydown"];

export function whenIdle(start: () => void): () => void {
  let done = false;
  const go = () => { if (!done) { done = true; start(); } };
  const waits = typeof requestIdleCallback === "function";
  const idle = waits ? requestIdleCallback(go, { timeout: 3000 }) : Number(setTimeout(go, 900));
  FIRST.forEach((type) => addEventListener(type, go, { passive: true, once: true }));
  return () => {
    done = true;
    FIRST.forEach((type) => removeEventListener(type, go));
    if (waits) cancelIdleCallback(idle);
    else clearTimeout(idle);
  };
}
