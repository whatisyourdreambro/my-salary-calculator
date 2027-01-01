// 입체 장난감 그림 하나 — 회사 업종, 직업, 계산기를 눈으로 알아보게 하는 장식이다(2027-01-01 운영자 요청: 움직이고, 누르면 반응하는 그림).
//  - 내용이 없는 장식이라 화면 읽기 도구에는 숨긴다. 그림이 없어도 글과 단추는 그대로 쓸 수 있다.
//  - 크기는 부르는 쪽이 정한다(className "h-11 w-11"). 그림 파일에는 움직일 여백이 있어 상자 밖으로 조금 넘치지만 자리는 차지하지 않는다.
//  - 처음에는 정지 그림(4~11KB)만 받는다. 움직이는 그림은 src/lib/motion/art.ts 가 쪽이 다 열린 뒤에 받는다.
//      auto  처음 보일 때 한 번 저절로 움직인다(한 쪽에 하나가 알맞다)
//      tap   손가락으로 눌러도 움직인다 — 링크나 단추가 아닌 그림에만. 광고 가까이에서는 art.ts 가 막는다
//    링크·단추 안의 그림은 마우스를 올리면 움직인다.
//  - 이 파일은 서버에서 그리는 부품만 부른다(stills.ts 머리말).
import "@/components/art/art.css";
import type { ArtName } from "@/lib/art/names";
import { ART_STILLS } from "@/lib/art/stills";

export default function Art({ name, big, auto, tap, lazy, className }: {
  name: ArtName;
  /** 머리 부분의 큰 그림(64px 넘게 보일 때) */
  big?: boolean;
  auto?: boolean;
  tap?: boolean;
  /** 첫 화면 아래의 그림은 가까워질 때 받는다 */
  lazy?: boolean;
  className?: string;
}) {
  const size = big ? 240 : 128;
  return (
    <span data-art={name} data-art-auto={auto ? "" : undefined} data-art-tap={tap ? "" : undefined} aria-hidden="true" className={className ? `ms-art ${className}` : "ms-art"}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 장식용 고정 파일(해시 이름), 최적화 라우트를 거치지 않는다 */}
      <img src={ART_STILLS[name][big ? "big" : "small"]} alt="" width={size} height={size} decoding="async" fetchPriority="low" loading={lazy ? "lazy" : undefined} />
    </span>
  );
}
