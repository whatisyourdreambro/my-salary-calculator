// 추천 카드의 작은 그림 — 눌러서 바뀌는 부품(use client)에서도 그려지는 카드라, 표 전체(stills.ts, 서버용) 대신 여기 적은 것만 스크립트에 실린다.
// 방문자 스크립트에 실리는 곳은 /tools 아래 쪽뿐이다(RelatedCalculatorsAuto). 하나에 30바이트쯤(gzip).
// ?art 를 떼지 않는다(까닭은 stills.ts 머리말).
import type { ArtStill } from "./urls";

const still = (avif: URL, webp: URL): ArtStill => ({ avif: avif.toString(), webp: webp.toString() });

export const CARD_STILLS = {
  calculator: still(new URL("../../assets/art/calculator-s.avif?art", import.meta.url), new URL("../../assets/art/calculator-s.webp?art", import.meta.url)),
  receipt: still(new URL("../../assets/art/receipt-s.avif?art", import.meta.url), new URL("../../assets/art/receipt-s.webp?art", import.meta.url)),
  house: still(new URL("../../assets/art/house-s.avif?art", import.meta.url), new URL("../../assets/art/house-s.webp?art", import.meta.url)),
  briefcase: still(new URL("../../assets/art/briefcase-s.avif?art", import.meta.url), new URL("../../assets/art/briefcase-s.webp?art", import.meta.url)),
  company: still(new URL("../../assets/art/company-s.avif?art", import.meta.url), new URL("../../assets/art/company-s.webp?art", import.meta.url)),
  cards: still(new URL("../../assets/art/cards-s.avif?art", import.meta.url), new URL("../../assets/art/cards-s.webp?art", import.meta.url)),
  scales: still(new URL("../../assets/art/scales-s.avif?art", import.meta.url), new URL("../../assets/art/scales-s.webp?art", import.meta.url)),
  gift: still(new URL("../../assets/art/gift-s.avif?art", import.meta.url), new URL("../../assets/art/gift-s.webp?art", import.meta.url)),
  laptop: still(new URL("../../assets/art/laptop-s.avif?art", import.meta.url), new URL("../../assets/art/laptop-s.webp?art", import.meta.url)),
  chart: still(new URL("../../assets/art/chart-s.avif?art", import.meta.url), new URL("../../assets/art/chart-s.webp?art", import.meta.url)),
  piggy: still(new URL("../../assets/art/piggy-s.avif?art", import.meta.url), new URL("../../assets/art/piggy-s.webp?art", import.meta.url)),
  heart: still(new URL("../../assets/art/heart-s.avif?art", import.meta.url), new URL("../../assets/art/heart-s.webp?art", import.meta.url)),
  barrel: still(new URL("../../assets/art/barrel-s.avif?art", import.meta.url), new URL("../../assets/art/barrel-s.webp?art", import.meta.url)),
  calendar: still(new URL("../../assets/art/calendar-s.avif?art", import.meta.url), new URL("../../assets/art/calendar-s.webp?art", import.meta.url)),
  gov: still(new URL("../../assets/art/gov-s.avif?art", import.meta.url), new URL("../../assets/art/gov-s.webp?art", import.meta.url)),
  policecap: still(new URL("../../assets/art/policecap-s.avif?art", import.meta.url), new URL("../../assets/art/policecap-s.webp?art", import.meta.url)),
  firehelmet: still(new URL("../../assets/art/firehelmet-s.avif?art", import.meta.url), new URL("../../assets/art/firehelmet-s.webp?art", import.meta.url)),
  blackboard: still(new URL("../../assets/art/blackboard-s.avif?art", import.meta.url), new URL("../../assets/art/blackboard-s.webp?art", import.meta.url)),
  armyhelmet: still(new URL("../../assets/art/armyhelmet-s.avif?art", import.meta.url), new URL("../../assets/art/armyhelmet-s.webp?art", import.meta.url)),
  podium: still(new URL("../../assets/art/podium-s.avif?art", import.meta.url), new URL("../../assets/art/podium-s.webp?art", import.meta.url)),
  car: still(new URL("../../assets/art/car-s.avif?art", import.meta.url), new URL("../../assets/art/car-s.webp?art", import.meta.url)),
  umbrella: still(new URL("../../assets/art/umbrella-s.avif?art", import.meta.url), new URL("../../assets/art/umbrella-s.webp?art", import.meta.url)),
  cart: still(new URL("../../assets/art/cart-s.avif?art", import.meta.url), new URL("../../assets/art/cart-s.webp?art", import.meta.url)),
  plant: still(new URL("../../assets/art/plant-s.avif?art", import.meta.url), new URL("../../assets/art/plant-s.webp?art", import.meta.url)),
  noodles: still(new URL("../../assets/art/noodles-s.avif?art", import.meta.url), new URL("../../assets/art/noodles-s.webp?art", import.meta.url)),
  ruler: still(new URL("../../assets/art/ruler-s.avif?art", import.meta.url), new URL("../../assets/art/ruler-s.webp?art", import.meta.url)),
};
