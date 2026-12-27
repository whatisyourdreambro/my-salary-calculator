// 한 줄 글의 금액·비율에 형광펜을 긋는다 (2026-12-27). 서버·클라이언트 공용 — 글자는 그대로이고, 칠한 모습이 서버 HTML 에 있다.
//
//   <p className="faq-answer …"><PenText>{guide.description}</PenText></p>
//
// scene: "load" 는 첫 화면 — 쪽이 열리면 앞에서부터 차례로 그어진다(globals.css 의 "E." 묶음). "" 는 아래쪽 — 화면에 들어올 때 그어진다
// (LateScenes 가 지켜본다). "go" 는 누른 뒤에 나타난 글 — 바로 그어진다.
// 태그에 여백·테두리가 없어 브라우저가 낱말을 종전과 똑같이 늘어놓는다 → 줄 수도, 아래 광고도 그대로다.
import type { CSSProperties } from "react";
import { figureParts } from "@/lib/readingMarks";

export default function PenText({ children, max, scene = "load" }: { children: string; max?: number; scene?: "load" | "" | "go" }) {
  let turn = 0;
  return (
    <>
      {figureParts(children, max).map(([text, hit], i) =>
        hit ? (
          <mark key={i} data-ms-scene={scene} data-ms-pen="" style={{ "--ms-i": turn++ } as CSSProperties}>
            {text}
          </mark>
        ) : (
          text
        ),
      )}
    </>
  );
}
