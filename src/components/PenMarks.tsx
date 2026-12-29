// 이미 고른 자리에 형광펜을 긋는다 (2026-12-27) — spans 는 [시작, 끝, …](readingMarks.ts figureSpans). 고르는 일까지 하는 것은 PenText 다.
// 글자는 그대로이고, 태그에 여백·테두리가 없어 줄 수도 그대로다(감싼 문단에 ms-pens 를 단다 — guides/article.css).
import type { CSSProperties, ReactNode } from "react";
import "@/components/guides/article.css";

export default function PenMarks({ text, spans, scene }: { text: string; spans: readonly number[]; scene: "load" | "" | "go" }): ReactNode {
  const out: ReactNode[] = [];
  let at = 0;
  for (let i = 0; i < spans.length; i += 2) {
    if (spans[i] > at) out.push(text.slice(at, spans[i]));
    at = spans[i + 1];
    out.push(
      <mark key={i} data-ms-scene={scene} data-ms-pen="" style={{ "--ms-i": i / 2 } as CSSProperties}>
        {text.slice(spans[i], at)}
      </mark>,
    );
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}
