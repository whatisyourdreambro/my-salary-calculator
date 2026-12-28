// 휴대폰의 "글자 크게" 설정을 알아챈다 (2026-12-28) — 네이버 앱 같은 앱 안 브라우저와 삼성 인터넷은 화면 폭은 그대로 두고 글자만 키운다.
// CSS 로는 물을 수 없어 16px 글자 한 줄의 높이를 잰다. 화면 전체를 키우는 확대는 px 도 같이 커져 걸리지 않는다.
// 알아채면 <html data-big-text> 를 달고, 나란히 놓인 것을 아래로 내리는 일은 src/app/late.css 가 한다. 모든 쪽에 실려 짧게 적는다.
export function markBigText(): void {
  const ruler = document.createElement("i");
  ruler.textContent = "가";
  ruler.style.cssText = "position:absolute;visibility:hidden;font:16px/1 a";
  document.body.append(ruler);
  // 1.15배부터
  if (ruler.offsetHeight > 18) document.documentElement.setAttribute("data-big-text", "");
  ruler.remove();
}
