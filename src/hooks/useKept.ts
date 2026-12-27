import { useEffect, useRef } from "react";

/**
 * 계산기 칸에 넣은 값을, 다른 쪽에 갔다 오거나 새로 고쳤을 때 되살린다 (2026-12-27, 구역 D).
 * 이 탭의 sessionStorage 에만 있다 — 주소에도 서버에도 넣지 않고, 탭을 닫으면 사라진다(간이 계산기의 moneysalary:calc 와 같은 방식).
 * 바꾼 적이 없으면 아무것도 남기지 않으므로, 예시 값이 바뀌면 다음 방문에는 새 예시가 보인다.
 */
export function useKept(name: string, value: string, restore: (value: string) => void) {
  const now = useRef({ ready: false, restore });
  now.current.restore = restore;
  useEffect(() => {
    const key = `moneysalary:field:${location.pathname}:${name}`;
    try {
      if (now.current.ready) { sessionStorage.setItem(key, value); return; }
      now.current.ready = true;
      const kept = sessionStorage.getItem(key);
      if (kept !== null && kept !== value) now.current.restore(kept);
    } catch { /* 저장할 수 없는 브라우저 */ }
  }, [name, value]);
}
