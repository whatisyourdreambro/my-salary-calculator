// 작은 불꽃 — 즐겨찾기에 넣거나 성과급이 계산됐을 때 한 번 (2026-12-26). 쓰는 쪽에서만 불러온다.
// 화면에 고정된 빈 층에 점 여덟 개를 뿌리고 지운다. 광고 가까이(점이 닿는 거리)에서는 뿌리지 않는다. 화면 읽기 도구에는 숨긴다.
import { adBoxes, calm, nearAd } from "./core";

const COLORS = ["--chart-1", "--chart-2", "--chart-3", "--chart-5"].map((name) => `hsl(var(${name}))`);
/** 파란 결과 카드 위에서 보이는 색 */
export const ON_BLUE = ["#fff", "#ffc53d", "#a9c4ff"];

export function burst(from: Element | null, reach = 46, colors = COLORS) {
  if (!from || calm() || typeof from.animate !== "function") return;
  const r = from.getBoundingClientRect();
  if (nearAd(r, adBoxes(), reach + 16)) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "ms-burst";
  layer.style.left = `${r.left + r.width / 2}px`;
  layer.style.top = `${r.top + r.height / 2}px`;
  document.body.append(layer);
  const ends = Array.from({ length: 8 }, (_, i) => {
    const dot = document.createElement("i");
    dot.style.background = colors[i % colors.length];
    layer.append(dot);
    const angle = (i / 8) * Math.PI * 2 + (i % 2) * 0.35;
    const far = reach * (i % 2 ? 0.72 : 1);
    return dot.animate(
      { translate: ["0px 0px", `${Math.cos(angle) * far}px ${Math.sin(angle) * far}px`], scale: ["0.4", "1", "0.2"], opacity: [1, 1, 0] },
      { duration: 620, easing: "cubic-bezier(0.1, 0.8, 0.3, 1)" },
    ).finished;
  });
  void Promise.allSettled(ends).then(() => layer.remove());
}
