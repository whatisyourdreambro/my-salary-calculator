// 손가락으로 미는 막대 (2026-12-27, 구역 D). 그림은 홈의 금액 막대와 같은 .ms-slide 이고, 값은 금액 그대로다(칸 번호가 아니다).
//
//   <Slider label="추가 세액공제" value={rate} min={0} max={50} step={5} text={`${rate}%`} onChange={setRate} />
//
// edge: 입력 칸의 아래 테두리에 겹쳐 놓는다 — 칸을 감싼 relative 상자 안에 둔다.
//   <div className="relative"><label>월 기본급 (만원)<NumberInput … /></label><Slider edge … /></div>
//  - 자리를 차지하지 않는다: 선은 칸의 아래 테두리와 겹치고 손잡이의 아래 절반(14px)만 밖으로 나온다. 아래에 20px 이상을 비워 둘 것.
//  - 잡을 수 있는 것은 손잡이(44px)뿐이라, 칸의 나머지를 누르면 종전처럼 글자를 친다.
import type { CSSProperties } from "react";

export interface SliderProps {
  /** 이름표(<label htmlFor>)가 따로 있으면 그 id — 막대가 이름표의 글로 불린다 */
  id?: string;
  describedBy?: string;
  /** 이름 — 옆 입력 칸과 구별되게 뒤에 "막대"를 붙여 읽는다 */
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** 화면 읽기 도구가 읽는 값 */
  text: string;
  onChange: (value: number) => void;
  edge?: boolean;
  /** 같은 값을 치는 칸이 바로 옆에 있어 키보드·화면 읽기 도구에는 내놓지 않는다(칸이 많은 계산기에서 탭이 두 배가 되지 않게) */
  quiet?: boolean;
  /** 쪽을 열고 조금 뒤 손잡이가 한 번 움찔한다 — 밀 수 있다는 표시. 첫 화면의 막대 하나에만 */
  hint?: boolean;
}

export default function Slider({ id, describedBy, label, value, min, max, step, text, onChange, edge, quiet, hint }: SliderProps) {
  const at = Math.min(max, Math.max(min, value || 0));
  return (
    <span className={edge ? "ms-slide ms-edge" : "ms-slide block"} data-ms-hint={hint ? "" : undefined} style={{ "--v": ((at - min) / (max - min)).toFixed(4), "--y": "1.375rem" } as CSSProperties}>
      {/* ms-focus-inset: 막대 상자는 옆이 잘리므로(overflow clip) 초점 테두리를 안쪽에 그린다.
          autoComplete off: 뒤로 왔을 때 브라우저가 막대 값만 되살려 칸의 숫자와 어긋나지 않게 */}
      <input id={id} aria-describedby={describedBy} className="ms-focus-inset" type="range" autoComplete="off" min={min} max={max} step={step} value={at} {...(quiet ? { "aria-hidden": true, tabIndex: -1 } : { "aria-label": id ? undefined : `${label} 막대`, "aria-valuetext": text })} onChange={(event) => onChange(Number(event.target.value))} />
      <span aria-hidden="true" className="ms-slide-line"><i /></span>
      <span aria-hidden="true" className="ms-slide-run"><i /></span>
    </span>
  );
}
