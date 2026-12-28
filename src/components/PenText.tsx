// 한 줄 글의 금액·비율에 형광펜을 긋는다 (2026-12-27). 서버·클라이언트 공용 — 글자는 그대로이고, 칠한 모습이 서버 HTML 에 있다.
//
//   <p className="faq-answer ms-pens …"><PenText>{guide.description}</PenText></p>       ms-pens 를 빼지 말 것(까닭은 guides/article.css)
//
// scene: "load" 는 첫 화면 — 쪽이 열리면 앞에서부터 차례로 그어진다(guides/article.css 의 [data-ms-pen]). "" 는 아래쪽 — 화면에 들어올 때 그어진다
// (LateScenes 가 지켜본다). "go" 는 누른 뒤에 나타난 글 — 바로 그어진다.
// 태그에 여백·테두리가 없고 문단이 1px 넓어(ms-pens) 줄 수도, 아래 광고도 그대로다.
import { figureSpans } from "@/lib/readingMarks";
import PenMarks from "./PenMarks";
import "@/components/guides/article.css";

export default function PenText({ children, max, scene = "load" }: { children: string; max?: number; scene?: "load" | "" | "go" }) {
  return <PenMarks text={children} spans={figureSpans(children, max)} scene={scene} />;
}
