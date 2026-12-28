// 휴대폰 메뉴를 열 때만 쓰는 것 — 묶음이 미끄러지기, 옆으로 밀어 닫기, 저장한 쪽, 그림.
// 메뉴 단추에 손이 닿는 순간 한 번 받는다(Header.tsx). 받기 전에는 움직임 없이 그대로 바뀐다.
import "@/app/late.css";

export { flip } from "@/lib/motion/flip";
export { swipeAway } from "@/lib/motion/swipe";
export { CATEGORY_LOOKS, TOOL_LOOKS } from "./categoryLook";
export { default as SavedInMenu } from "./SavedInMenu";
