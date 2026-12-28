// 막대(Slider)를 손가락과 마우스로 다루는 부분 (2026-12-27, 구역 D).
//
// 진짜 range 칸에 맡기면 두 가지가 어긋난다.
//  - 안드로이드 크롬은 손가락이 닿는 순간 값을 그 자리로 옮긴다 → 막대 위에서 쪽을 넘기기만 해도 금액이 바뀐다.
//  - 칸의 아래 테두리에 얹은 막대는 손잡이 옆을 누르면 뒤의 글자 칸이 눌려 자판이 올라왔다.
// 그래서 닿기만 해서는 바뀌지 않게 한다: 톡 누르면 손잡이가 그 자리로 가고, 옆으로 밀면 손가락을 따라오고, 위아래로 밀면 쪽이 넘어간다.
// 값은 늘 진짜 range 칸에 넣는다 — 눈금에 맞추는 것도, 바뀐 것을 알리는 것(input)도 그 칸이 한다. 키보드와 화면 읽기 도구는 그 칸을 그대로 쓴다.
//
// 막대의 첫 아이는 range 칸, 마지막 아이의 첫 아이는 그린 손잡이다(Slider.tsx, ../pay/MoneySlider.tsx, ../stats/HillSlider.tsx).
import type { MouseEvent, PointerEvent } from "react";

/** 손잡이가 차지하는 폭(px) — slider.css 의 --w(2.75rem)와 같다. 손가락으로 잡을 수 있는 가장 작은 크기이기도 하다 */
export const KNOB = 44;

/** 지금 닿아 있는 손가락. off = 손잡이 한가운데에서 비켜 잡은 만큼(손잡이 밖이면 0), moved = 옆으로 밀기 시작했나 */
let hand: { x: number; y: number; off: number; moved: boolean } | null = null;

function put(slide: HTMLElement, x: number) {
  const input = slide.firstElementChild as HTMLInputElement;
  const box = slide.getBoundingClientRect();
  const min = Number(input.min);
  const value = min + (Number(input.max) - min) * ((x - box.left - KNOB / 2) / (box.width - KNOB));
  // 리액트는 value 를 직접 바꾼 것을 "이미 아는 값"으로 친다. 원래 setter 로 넣어야 onChange 가 온다
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, String(value));
  // byHand: 스크립트가 낸 input 이지만 사람이 민 것이다(useCalculatorMeasurement 가 계산 시작으로 센다)
  input.dispatchEvent(Object.assign(new Event("input", { bubbles: true }), { byHand: true }));
}

/** 막대를 감싼 요소에 펼쳐 넣는다: <span {...slideHand}> */
export const slideHand = {
  onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button) return;
    const slide = event.currentTarget;
    const knob = slide.lastElementChild!.firstElementChild!.getBoundingClientRect();
    const off = event.clientX - knob.left - knob.width / 2;
    const mouse = event.pointerType === "mouse";
    const onKnob = Math.abs(off) <= KNOB / 2;
    // 마우스에는 쪽 넘기기와 헷갈릴 일이 없다 → 누르는 순간 그 자리로
    hand = { x: event.clientX, y: event.clientY, off: onKnob ? off : 0, moved: mouse && !onKnob };
    if (!mouse) return; // 손가락은 브라우저가 처음 닿은 요소에 붙여 둔다
    slide.setPointerCapture(event.pointerId);
    if (!onKnob) put(slide, event.clientX);
  },
  onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!hand || !event.buttons) return;
    if (!hand.moved) {
      const across = Math.abs(event.clientX - hand.x);
      if (across < 5 || across < Math.abs(event.clientY - hand.y)) return;
      hand.moved = true;
    }
    event.currentTarget.dataset.pull = "";
    put(event.currentTarget, event.clientX - hand.off);
  },
  /** 쪽을 넘기기 시작했다 — 닿은 일은 없던 것으로 */
  onPointerCancel() { hand = null; },
  onLostPointerCapture(event: PointerEvent<HTMLElement>) { delete event.currentTarget.dataset.pull; },
  onClick(event: MouseEvent<HTMLElement>) {
    if (hand && !hand.moved && !hand.off) put(event.currentTarget, event.clientX);
    hand = null;
  },
};
