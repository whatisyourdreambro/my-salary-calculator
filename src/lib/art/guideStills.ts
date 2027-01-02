// 글 분류의 작은 그림 일곱 개의 주소 — 글 카드는 눌러서 바뀌는 목록(use client)에서도 그려진다. 추천 카드의 표(cardStills)와 한 파일에 두면 둘 다 실린다.
import type { GuideArtName } from "@/lib/guideLooks";
import type { ArtStill } from "./urls";

const still = (avif: URL, webp: URL): ArtStill => ({ avif: avif.toString(), webp: webp.toString() });

export const GUIDE_STILLS: Readonly<Record<GuideArtName, ArtStill>> = {
  envelope: still(new URL("../../assets/art/envelope-s.avif?art", import.meta.url), new URL("../../assets/art/envelope-s.webp?art", import.meta.url)),
  receipt: still(new URL("../../assets/art/receipt-s.avif?art", import.meta.url), new URL("../../assets/art/receipt-s.webp?art", import.meta.url)),
  chart: still(new URL("../../assets/art/chart-s.avif?art", import.meta.url), new URL("../../assets/art/chart-s.webp?art", import.meta.url)),
  chip: still(new URL("../../assets/art/chip-s.avif?art", import.meta.url), new URL("../../assets/art/chip-s.webp?art", import.meta.url)),
  house: still(new URL("../../assets/art/house-s.avif?art", import.meta.url), new URL("../../assets/art/house-s.webp?art", import.meta.url)),
  rocket: still(new URL("../../assets/art/rocket-s.avif?art", import.meta.url), new URL("../../assets/art/rocket-s.webp?art", import.meta.url)),
  plant: still(new URL("../../assets/art/plant-s.avif?art", import.meta.url), new URL("../../assets/art/plant-s.webp?art", import.meta.url)),
};
