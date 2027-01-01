// 글 분류의 입체 그림 한 칸(.ms-cat) — 글 카드의 분류 이름 옆에 선다. 눌러서 바뀌는 목록에서도 그려지므로 일곱 개의 주소만 갖는다(표 전체는 서버용).
import ArtPicture from "@/components/art/ArtPicture";
import { GUIDE_STILLS } from "@/lib/art/guideStills";
import { guideLook } from "@/lib/guideLooks";
import "./cards.css";

export default function GuidePicture({ category, className }: { category: string; className?: string }) {
  const look = guideLook(category);
  if (!look) return null;
  return (
    <span aria-hidden="true" className={className ? `ms-cat ${className}` : "ms-cat"} style={look.style}>
      <ArtPicture name={look.art} {...GUIDE_STILLS[look.art]} lazy className="h-[88%] w-[88%]" />
    </span>
  );
}
