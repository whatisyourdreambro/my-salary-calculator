// 요소 아래로 첫 광고까지 남은 거리(px) — 칸 아래에 겹쳐 뜨는 것이 광고를 덮지 않게 줄 수를 정할 때 쓴다 (2026-12-27). 광고가 없으면 아주 큰 값.
import { adBoxes, rect } from "./core";

export function roomBelow(el: Element): number {
  const r = rect(el);
  return Math.min(9999, ...adBoxes().filter((ad) => ad.bottom > r.bottom && ad.left < r.right && ad.right > r.left).map((ad) => ad.top - r.bottom));
}
