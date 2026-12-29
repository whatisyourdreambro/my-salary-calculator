// 글의 목차 — 지하철 노선도처럼 한 줄로 이어진 제목들 (2026-12-27).
// 어디를 읽는지는 src/lib/motion/reading.ts 가 속성(aria-current·data-read)과 변수(--go: 줄이 찬 데까지의 px)로만 알려 준다 → 서버 컴포넌트로 충분하다.
// 번호·동그라미·간격은 모두 toc.css 의 .ms-stops 에 있다. 글 한 편에 목차가 둘(넓은 화면 왼쪽, 휴대폰 접힌 칸)이라 태그를 아낀다.
import type { GuideHeading } from "@/lib/guideHeadings";
import "./toc.css";

export default function TableOfContents({ headings, cascade }: { headings: readonly GuideHeading[]; cascade?: boolean }) {
  if (headings.length === 0) return null;

  return (
    <nav aria-label="이 글의 목차" data-toc="" className="ms-stops">
      <i aria-hidden="true" />
      <ol data-ms-cascade={cascade ? "4" : undefined}>
        {headings.map((heading) => (
          <li key={heading.id}>
            <a href={`#${encodeURIComponent(heading.id)}`}>
              <span>
                {heading.text}
                {heading.table && <small>표</small>}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
