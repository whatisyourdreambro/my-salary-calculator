// 추천 카드의 작은 그림 — 눌러서 바뀌는 부품(use client)에서도 그려지는 카드라, 표 전체(stills.ts, 서버용) 대신 여기 적은 것만 스크립트에 실린다.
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
  plug: still(new URL("../../assets/art/plug-s.avif?art", import.meta.url), new URL("../../assets/art/plug-s.webp?art", import.meta.url)),
  chart: still(new URL("../../assets/art/chart-s.avif?art", import.meta.url), new URL("../../assets/art/chart-s.webp?art", import.meta.url)),
  piggy: still(new URL("../../assets/art/piggy-s.avif?art", import.meta.url), new URL("../../assets/art/piggy-s.webp?art", import.meta.url)),
  burner: still(new URL("../../assets/art/burner-s.avif?art", import.meta.url), new URL("../../assets/art/burner-s.webp?art", import.meta.url)),
  heart: still(new URL("../../assets/art/heart-s.avif?art", import.meta.url), new URL("../../assets/art/heart-s.webp?art", import.meta.url)),
  chat: still(new URL("../../assets/art/chat-s.avif?art", import.meta.url), new URL("../../assets/art/chat-s.webp?art", import.meta.url)),
  barrel: still(new URL("../../assets/art/barrel-s.avif?art", import.meta.url), new URL("../../assets/art/barrel-s.webp?art", import.meta.url)),
  safe: still(new URL("../../assets/art/safe-s.avif?art", import.meta.url), new URL("../../assets/art/safe-s.webp?art", import.meta.url)),
  calendar: still(new URL("../../assets/art/calendar-s.avif?art", import.meta.url), new URL("../../assets/art/calendar-s.webp?art", import.meta.url)),
};
