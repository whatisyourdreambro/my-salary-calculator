// 움직이는 그림(AVIF, 3초)의 주소. src/lib/motion/art.ts 만 읽는다 — 쪽이 다 열리고 한가해진 뒤에 받는 조각이라 첫 화면을 늦추지 않는다.
import type { ArtName } from "./names";

export const ART_MOVES: Partial<Record<ArtName, string>> = {
  car: new URL("../../assets/art/car.avif", import.meta.url).toString(),
  chip: new URL("../../assets/art/chip.avif", import.meta.url).toString(),
  envelope: new URL("../../assets/art/envelope.avif", import.meta.url).toString(),
  noodles: new URL("../../assets/art/noodles.avif", import.meta.url).toString(),
  ship: new URL("../../assets/art/ship.avif", import.meta.url).toString(),
};
