// 성과급 돈다발 — 세전만큼 쌓이고, 세금·보험 몫이 옆으로 옮겨지고, 남은 것이 내가 받는 돈이다 (2026-12-27, 구역 D).
//
//   <MoneyStack gross={15_950_000} net={11_030_000} />
//
//  - 그림과 움직임은 모두 CSS(.ms-cash)다. 감싼 요소의 data-wait · data-show 를 따른다(src/hooks/useShow.ts):
//    못 본 동안은 비어 있다가, 보이면 한 단씩 떨어져 쌓이고 위의 몇 단이 한 덩어리로 들려 오른쪽으로 건너간다.
//  - 단은 80ms 마다 하나씩 320ms 동안 떨어진다 → 한꺼번에 움직이는 것은 네댓이라, 바로 아래 줄들이 함께 움직여도 12개 안이다.
//  - 보고 있는 동안 금액이 바뀌면 늘어난 단만 위에서 떨어지고, 줄어든 단은 떠올라 사라진다.
//  - 높이는 언제나 같다(결과 바로 아래 광고가 움직이지 않는다). 글은 없다 — 금액은 옆에 글로 따로 적는다.
import type { CSSProperties } from "react";
import "./money-stack.css";

/** 가장 높은 더미의 단 수 */
export const TOP = 10;
/** 오른쪽(세금·보험)에 놓일 수 있는 가장 많은 단 */
const TAX_TOP = 6;

/** 금액이 클수록 높다: 100만원 4단, 1,000만원 6단, 1억원 9단, 5억원부터 10단. 네 배가 되면 한 단 반쯤 는다 */
export const stackLayers = (won: number) =>
  won > 0 ? Math.min(TOP, Math.max(3, Math.round(4 + 0.7 * Math.log2(won / 1_000_000)))) : 0;

/** 더미를 받는 돈·세금으로 나눈 단 수. 세금이 조금이라도 있으면 한 단은 옮기고, 받는 돈은 한 단은 남긴다 */
export function splitLayers(gross: number, net: number): [net: number, tax: number] {
  const all = stackLayers(gross);
  const tax = all && net < gross ? Math.min(TAX_TOP, all - 1, Math.max(1, Math.round(all * (1 - Math.max(0, net) / gross)))) : 0;
  return [all - tax, tax];
}

const layers = (top: number, on: number) =>
  Array.from({ length: top }, (_, i) => <i key={i} data-off={i < on ? undefined : ""} style={{ "--i": i } as CSSProperties} />);

export default function MoneyStack({ gross, net }: { gross: number; net: number }) {
  const [mine, tax] = splitLayers(gross, net);
  return (
    <span aria-hidden="true" className="ms-cash" style={{ "--n": mine, "--t": tax } as CSSProperties}>
      <span className="ms-pile">
        {layers(TOP, mine)}
        {mine > 0 && [0, 1, 2].map((i) => <b key={`${net}-${i}`} style={{ "--i": i } as CSSProperties} />)}
      </span>
      <span className="ms-pile" data-tax="">{layers(TAX_TOP, tax)}</span>
    </span>
  );
}
