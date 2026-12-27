// 글의 목차 — 지하철 노선도처럼 한 줄로 이어진 제목들 (2026-12-27).
// 어디를 읽는지는 src/lib/motion/reading.ts 가 속성(aria-current·data-read)과 변수(--go: 줄이 찬 데까지의 px)로만 알려 준다 → 서버 컴포넌트로 충분하다.
// 겉모습과 움직임은 globals.css 의 "E." 묶음(.ms-stops).
import type { GuideHeading } from "@/lib/guideHeadings";

export default function TableOfContents({ headings, cascade }: { headings: readonly GuideHeading[]; cascade?: boolean }) {
  if (headings.length === 0) return null;

  return (
    <nav aria-label="이 글의 목차" data-toc="" className="ms-stops">
      <i aria-hidden="true" />
      <ol className="text-sm" data-ms-cascade={cascade ? "4" : undefined}>
        {headings.map((heading, index) => (
          <li key={heading.id}>
            <a
              href={`#${encodeURIComponent(heading.id)}`}
              className="flex min-h-11 items-start gap-3 rounded-lg py-2.5 pr-2 leading-6 text-muted-foreground hover:text-foreground"
            >
              <span aria-hidden="true" className="ms-stop">{index + 1}</span>
              <span className="min-w-0">
                {heading.text}
                {heading.table && <span className="ms-stop-tag">표</span>}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
