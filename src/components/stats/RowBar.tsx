// 표의 줄 전체에 옅게 깔리는 막대 (2026-12-27, 구역 F). 자리를 차지하지 않아 줄 높이도 아래 광고도 그대로다. 서버·브라우저 공용.
//
//   <div className={BARS}>                                   막대 길이의 기준이 되는 상자
//     <table><tbody><tr data-ms-quiet="">                    줄은 가만히 있고 막대만 자란다(한꺼번에 12개까지)
//       <th scope="row"><RowBar value={pay / most} />서울</th> …      막대는 줄의 첫 칸 안에 둔다
//
// 막대는 글이 없는 그림이라 화면 읽기 도구에 잡히지 않는다. 숫자는 칸에 글로 적혀 있다.
import type { CSSProperties } from "react";
import "@/components/motion/rows.css";

/** 막대의 모습은 회사 순위표와 같은 것을 쓴다(motion/rows.css) */
export const BARS = "ms-bars ms-first";

const long = (value: number) => ({ "--v": +(Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0).toFixed(3) }) as CSSProperties;

/** 목록의 한 칸(링크·상자) 뒤에 깔리는 막대 — 칸에 UNDER 를 달고 그 안에 <LinkBar /> 를 둔다 */
export const UNDER = "ms-behind";
export const LinkBar = ({ value }: { value: number }) => <span className="ms-fill-bar" style={long(value)}><i data-ms-bar="" /></span>;
/** 카드 바닥의 가는 막대 — 글이 여러 줄인 카드에 쓴다. 역시 UNDER 안에 둔다 */
export const BaseBar = ({ value }: { value: number }) => <span className="ms-gauge" style={long(value)}><i data-ms-bar="" /></span>;

export default function RowBar({ value }: { value: number }) {
  return <span className="ms-row-bar" style={long(value)}><i data-ms-bar="" /></span>;
}
