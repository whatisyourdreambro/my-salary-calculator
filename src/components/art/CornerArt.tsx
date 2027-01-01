// 직업 쪽 머리 카드의 모서리 그림 — 카드의 빈 모서리에 떠 있어 높이와 줄바꿈은 그대로다(art.css 의 .ms-art-corner). 카드에는 relative 가 있어야 한다.
import "@/components/art/art.css";
import Art from "@/components/art/Art";
import type { ArtName } from "@/lib/art/names";

/** title — 카드 제목의 이름(연도와 '연봉'은 빼고). 네 글자까지는 제목 옆이 비고, 더 길면 제목 위 줄에만 서는 작은 크기로 둔다 */
export default function CornerArt({ art, title }: { art: ArtName; title: string }) {
  return <Art name={art} big auto tap className={title.length > 4 ? "ms-art-corner ms-art-corner-s" : "ms-art-corner"} />;
}
