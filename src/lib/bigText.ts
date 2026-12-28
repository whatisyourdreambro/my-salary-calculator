// 휴대폰의 "글자 크게" 설정을 알아챈다 (2026-12-28) — 네이버 앱 같은 앱 안 브라우저와 삼성 인터넷은 화면 폭은 그대로 두고 글자만 키운다.
// CSS 로는 물을 수 없어 글자 한 줄의 너비를 잰다: 캔버스의 글자는 그 설정을 따르지 않는다. 화면 전체를 키우는 확대는 둘 다 같이 커져 걸리지 않는다.
// 알아채면 <html data-big-text> 를 달고, 나란히 놓인 것을 아래로 내리는 일은 src/app/late.css 가 한다.
/** 이만큼(1.15배) 커지면 큰 글씨로 본다 */
export const BIG_TEXT = 1.15;

export function markBigText(): void {
  try {
    const ruler = document.createElement("span"), pen = document.createElement("canvas").getContext("2d");
    if (!pen) return;
    pen.font = "16px sans-serif";
    ruler.textContent = "월급과 연봉 1,234,567원";
    ruler.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;letter-spacing:0;font:16px sans-serif";
    document.body.append(ruler);
    if (ruler.offsetWidth > pen.measureText(ruler.textContent).width * BIG_TEXT) document.documentElement.setAttribute("data-big-text", "");
    ruler.remove();
  } catch { /* 캔버스를 막아 둔 브라우저 — 종전 화면 그대로 */ }
}
