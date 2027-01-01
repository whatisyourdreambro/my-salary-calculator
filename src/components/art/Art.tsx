// 입체 장난감 그림 하나 — 회사 업종, 직업, 계산기를 눈으로 알아보게 하는 장식이다(2027-01-01 운영자 요청: 움직이고, 누르면 반응하는 그림).
//  - 내용이 없는 장식이라 화면 읽기 도구에는 숨긴다. 그림이 없어도 글과 단추는 그대로 쓸 수 있다.
//  - 크기는 부르는 쪽이 정한다(className "h-11 w-11"). 그림 파일에는 움직일 여백이 있어 상자 밖으로 조금 넘치지만 자리는 차지하지 않는다.
//  - 처음에는 정지 그림만 받는다(AVIF 2~6KB, 못 읽는 브라우저는 WebP). 움직이는 그림은 src/lib/motion/art.ts 가 쪽이 다 열린 뒤에 받는다.
//      auto  처음 보일 때 한 번 저절로 움직인다(한 쪽에 하나가 알맞다)
//      tap   손가락으로 눌러도 움직인다 — 링크나 단추가 아닌 그림에만. 광고 가까이에서는 art.ts 가 막는다
//    링크·단추 안의 그림은 마우스를 올리면 움직인다.
//  - 이 파일은 서버에서 그리는 부품만 부른다(stills.ts 머리말). 눌러서 바뀌는 부품은 서버가 만든 <Art /> 나, 주소를 넘겨받아 ArtPicture 를 쓴다.
import ArtPicture, { type ArtPictureProps } from "@/components/art/ArtPicture";
import { ART_STILLS } from "@/lib/art/stills";

/** big — 머리 부분의 큰 그림(56px 넘게 보일 때) */
export default function Art({ name, big, ...rest }: { big?: boolean } & Omit<ArtPictureProps, "avif" | "webp" | "size">) {
  return <ArtPicture name={name} {...ART_STILLS[name][big ? "big" : "small"]} size={big ? 240 : 128} {...rest} />;
}
