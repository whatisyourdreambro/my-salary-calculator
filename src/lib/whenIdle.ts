// 쪽이 한가해지거나 방문자가 처음 만지거나 스크롤할 때 한 번 부른다 (2026-12-27). 돌려주는 함수로 그만둔다. 나중에 받아도 되는 조각용.
//   whenIdle(start)          지금부터 한가해지기를 기다린다
//   whenIdle(start, "load")  그림까지 다 받은 뒤부터 기다린다(만지거나 스크롤하면 그 전이라도 부른다)
const FIRST = ["pointerdown", "scroll", "keydown"];

export function whenIdle(start: () => void, after?: "load"): () => void {
  let done = false;
  let idle = 0;
  const waits = typeof requestIdleCallback === "function";
  const wait = () => { idle = waits ? requestIdleCallback(go, { timeout: 3000 }) : Number(setTimeout(go, 900)); };
  const stop = () => {
    done = true;
    FIRST.forEach((type) => removeEventListener(type, go));
    if (after) removeEventListener(after, wait);
    if (waits) cancelIdleCallback(idle);
    else clearTimeout(idle);
  };
  function go() {
    if (done) return;
    stop();
    start();
  }
  FIRST.forEach((type) => addEventListener(type, go, { passive: true }));
  if (after) addEventListener(after, wait, { once: true });
  else wait();
  return stop;
}
