// 여닫는 것의 화살표 — 열리면 위를 본다. details 안에서는 스스로 돌고(group-open), 단추에서는 open 을 준다 (2026-12-27, 구역 D).
export default function Chevron({ open }: { open?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={`shrink-0 transition-transform duration-200 group-open:rotate-180 ${open ? "rotate-180" : ""}`}><path d="m4 6 4 4 4-4" /></svg>
  );
}
