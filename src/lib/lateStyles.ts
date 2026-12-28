// 누른 뒤에야 나타나는 것(메뉴와 검색 창, 알림 말풍선, 불꽃, 다음 쪽을 여는 줄)의 모양 — src/app/late.css (2026-12-28).
// 모든 쪽이 첫 그림을 그리기 전에 기다리던 스타일 파일(globals.css)에서 덜어 냈다. 쪽이 한가해지거나 처음 만질 때
// MotionRuntime 이 한 번 부른다. 동작 줄이기·데이터 절약이어도 받는다: 말풍선의 자리와 메뉴의 닫기(✕) 그림이 여기 있다.
let asked = false;

export function lateStyles(): void {
  if (asked) return;
  asked = true;
  // import() 는 서버·엣지 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
  if (typeof window !== "undefined") import("@/app/late.css").catch(() => { asked = false; });
}
