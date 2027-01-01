// 그림 한 장의 모양 — 주소를 받아 그리기만 한다. 눌러서 바뀌는 부품(use client)도 쓸 수 있다(주소 표는 들어 있지 않다).
// 서버에서 그리는 부품은 이름만 주면 되는 Art.tsx 를 쓴다. 지키는 것은 Art.tsx 머리말에 있다.
import "@/components/art/art.css";
import type { ArtName } from "@/lib/art/names";

export interface ArtPictureProps {
  name: ArtName;
  avif: string;
  webp: string;
  /** 파일의 크기(240 머리 부분, 128 목록) — 보이는 크기는 className 이 정한다 */
  size?: 128 | 240;
  auto?: boolean;
  tap?: boolean;
  /** 첫 화면 아래의 그림은 가까워질 때 받는다 */
  lazy?: boolean;
  className?: string;
}

export default function ArtPicture({ name, avif, webp, size = 128, auto, tap, lazy, className }: ArtPictureProps) {
  return (
    <span data-art={name} data-art-auto={auto ? "" : undefined} data-art-tap={tap ? "" : undefined} aria-hidden="true" className={className ? `ms-art ${className}` : "ms-art"}>
      <picture>
        <source srcSet={avif} type="image/avif" />
        {/* eslint-disable-next-line @next/next/no-img-element -- 장식용 고정 파일(해시 이름), 최적화 라우트를 거치지 않는다 */}
        <img src={webp} alt="" width={size} height={size} decoding="async" fetchPriority="low" loading={lazy ? "lazy" : undefined} />
      </picture>
    </span>
  );
}
