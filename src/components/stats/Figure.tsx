// 사람 그림 하나 — "나"와 경력 계단을 오르는 사람 (2026-12-27, 구역 F). 색은 감싼 곳의 글자색을 따른다. 크기는 stats.module.css 가 정한다.
export default function Figure({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 18 28" className={className}>
      <path fill="currentColor" stroke="hsl(var(--card))" strokeWidth="1.5" paintOrder="stroke"
        d="M9 1a3.4 3.4 0 1 1 0 6.8A3.4 3.4 0 0 1 9 1ZM5.4 8.9h7.2a2.2 2.2 0 0 1 2.2 2.2v6a1.2 1.2 0 0 1-2.4 0v-4.7h-.5v13a1.4 1.4 0 0 1-2.8 0v-7h-.2v7a1.4 1.4 0 0 1-2.8 0v-13h-.5v4.7a1.2 1.2 0 0 1-2.4 0v-6a2.2 2.2 0 0 1 2.2-2.2Z" />
    </svg>
  );
}
