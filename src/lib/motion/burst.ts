// 작은 불꽃 — 즐겨찾기에 넣거나 성과급이 계산됐을 때 한 번 (2026-12-26). 쓰는 쪽에서만 불러온다.
// fly 는 누른 그림을 다른 자리로 날려 보낸다 — 저장한 것을 어디서 다시 볼 수 있는지 눈으로 알게 (2026-12-27, 즐겨찾기).
// 화면에 고정된 빈 층에 점(여덟 개)을 뿌리고 지운다. 광고 가까이(점이 닿는 거리)에서는 뿌리지 않는다. 화면 읽기 도구에는 숨긴다.
import "@/app/late.css";
import { adBoxes, calm, nearAd, rect } from "./core";

/** picture 를 베낀 그림이 to 의 가운데로 활처럼 날아가 앉는다. 가는 길에 광고가 있거나 to 가 보이지 않으면 날지 않는다 */
export function fly(picture: Element | null, to: Element | null | undefined) {
  if (!picture || !to || calm()) return;
  const a = rect(picture);
  const b = rect(to);
  if (!b.width || nearAd({ top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom), left: Math.min(a.left, b.left), right: Math.max(a.right, b.right) }, adBoxes(), 12)) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "ms-burst";
  layer.style.left = `${a.left}px`;
  layer.style.top = `${a.top}px`;
  const copy = picture.cloneNode(true) as Element;
  layer.append(copy);
  document.body.append(layer);
  const [x, y] = [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2];
  // 가로와 세로를 다른 곡선으로 — 곧장 가지 않고 솟았다가 휘어 들어간다
  layer.animate({ translate: ["0px 0px", `${x}px 0px`] }, { duration: 640, easing: "cubic-bezier(0.5, 0, 0.6, 1)" });
  copy.animate({ translate: ["0px 0px", `0px ${y}px`], scale: ["1", "2", "0.9"], opacity: [1, 1, 0.6] }, { duration: 640, easing: "cubic-bezier(0.2, 0.8, 0.5, 1)" }).onfinish = () => layer.remove();
}

const COLORS = ["--chart-1", "--chart-2", "--chart-3", "--chart-5"].map((name) => `hsl(var(${name}))`);
/** 파란 결과 카드 위에서 보이는 색 */
export const ON_BLUE = ["#fff", "#ffc53d", "#a9c4ff"];

export function burst(from: Element | null, reach = 46, dots = 8, colors = COLORS) {
  if (!from || calm() || typeof from.animate !== "function") return;
  const r = from.getBoundingClientRect();
  if (nearAd(r, adBoxes(), reach + 16)) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "ms-burst";
  layer.style.left = `${r.left + r.width / 2}px`;
  layer.style.top = `${r.top + r.height / 2}px`;
  document.body.append(layer);
  const ends = Array.from({ length: dots }, (_, i) => {
    const dot = document.createElement("i");
    dot.style.background = colors[i % colors.length];
    layer.append(dot);
    const angle = (i / dots) * Math.PI * 2 + (i % 2) * 0.35;
    const far = reach * (i % 2 ? 0.72 : 1);
    return dot.animate(
      { translate: ["0px 0px", `${Math.cos(angle) * far}px ${Math.sin(angle) * far}px`], scale: ["0.4", "1", "0.2"], opacity: [1, 1, 0] },
      { duration: 620, easing: "cubic-bezier(0.1, 0.8, 0.3, 1)" },
    ).finished;
  });
  void Promise.allSettled(ends).then(() => layer.remove());
}
