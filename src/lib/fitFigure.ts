// 큰 금액이 휴대폰에서도 언제나 한 줄에 들어가는 글자 크기 (2026-12-27).
//
//   <p className="whitespace-nowrap text-[length:var(--fit)] leading-[3rem] sm:text-5xl" style={fitFigure(fmt(net), 8)}>
//     <AnimatedNumber value={net} /><span className="ml-1 text-2xl">원</span>
//   </p>
//
// --em 은 글 전체의 폭(글자 크기의 배수) — 화면이 아니라 상자 너비에 맞출 때 calc(21rem / var(--em)) 처럼 쓴다.
// 글자 수로 크기를 정하므로 금액이 커져도 줄이 늘지 않고, 줄 높이를 고정하면 아래 광고도 움직이지 않는다.
import type { CSSProperties } from "react";

/** 같은 폭 숫자(Pretendard, 가장 굵게)의 글자 폭 — em */
const WIDTH = (char: string) => (/\d/.test(char) ? 0.67 : /[,.]/.test(char) ? 0.31 : 0.92);

/** around: 화면 너비에서 금액이 쓸 수 없는 만큼(rem) — 쪽 여백 + 카드 여백 + 뒤에 따로 붙는 "원". max: 가장 큰 크기 */
export function fitFigure(text: string, around: number, max = "3rem"): CSSProperties {
  const em = Array.from(text).reduce((sum, char) => sum + WIDTH(char), 0);
  return { "--fit": `min(${max}, calc((100vw - ${around}rem) / ${em.toFixed(2)}))`, "--em": em.toFixed(2) } as CSSProperties;
}
