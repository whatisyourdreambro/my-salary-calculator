import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteCss } from "./siteCss";

// 막대를 손가락으로 다루는 부분(src/components/calc/slideHand.ts). 화면 없이, 브라우저의 range 칸처럼 눈금에 맞추는 가짜 칸으로 돌린다.
const interact = vi.hoisted(() => vi.fn());
vi.mock("react", async (original) => ({
  ...await original<typeof import("react")>(),
  useState: (first: unknown) => [first, vi.fn()],
  useRef: (first: unknown) => ({ current: first }),
  useCallback: (callback: unknown) => callback,
  useEffect: () => undefined,
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/home-loan" }));
vi.mock("@/lib/calculationTracking", () => ({ calculationTracking: { visit: vi.fn(), interact, result: () => false } }));

import { KNOB, slideHand } from "@/components/calc/slideHand";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";

/** 브라우저의 range 처럼 끝값 안으로 넣고 눈금에 맞춘다 */
class RangeInput extends EventTarget {
  type = "range"; inputMode = "";
  min = "0"; max = "100"; step = "5";
  private now = 30;
  get value() { return String(this.now); }
  set value(raw: string) {
    const [min, max, step] = [this.min, this.max, this.step].map(Number);
    this.now = Math.min(max, min + Math.round((Math.min(max, Math.max(min, Number(raw))) - min) / step) * step);
  }
  closest() { return this; }
}

/** 왼쪽 끝이 20px, 폭이 344px 인 막대 — 손잡이의 한가운데는 42px 에서 342px 사이를 오간다(1 이 3px) */
function slider() {
  const input = new RangeInput();
  const box = { left: 20, width: 344 };
  const centre = () => box.left + KNOB / 2 + (box.width - KNOB) * (Number(input.value) / 100);
  const slide = {
    firstElementChild: input,
    lastElementChild: { firstElementChild: { getBoundingClientRect: () => ({ left: centre() - 14, width: 28 }) } },
    getBoundingClientRect: () => box,
    dataset: {} as Record<string, string>,
    setPointerCapture: vi.fn(),
  };
  const heard: Event[] = [];
  input.addEventListener("input", (event) => heard.push(event));
  const send = (type: keyof typeof slideHand, x: number, y = 300, more: object = {}) =>
    (slideHand[type] as (event: unknown) => void)({ currentTarget: slide, clientX: x, clientY: y, button: 0, buttons: 1, pointerId: 7, pointerType: "touch", ...more });
  return { input, slide, heard, send, centre };
}

beforeEach(() => { vi.stubGlobal("HTMLInputElement", RangeInput); vi.stubGlobal("Element", RangeInput); interact.mockClear(); });
afterEach(() => vi.unstubAllGlobals());

describe("막대와 손가락(slideHand)", () => {
  it("닿기만 해서는 바뀌지 않고, 손잡이 옆을 톡 누르면 손잡이가 그 자리로 간다", () => {
    const { input, heard, send } = slider();
    send("onPointerDown", 42 + 240);
    expect([input.value, heard.length]).toEqual(["30", 0]);
    send("onClick", 42 + 240);
    expect([input.value, heard.length]).toEqual(["80", 1]);
  });

  it("막대 위에서 쪽을 넘기면(위아래로 밀면) 값이 그대로다", () => {
    const { input, heard, send, slide } = slider();
    send("onPointerDown", 250);
    send("onPointerMove", 256, 285); // 옆으로 6px 갔지만 위로 15px 갔다
    send("onPointerCancel", 256, 285);
    send("onLostPointerCapture", 256, 285);
    send("onClick", 256, 285); // 손을 댄 적이 없는 누름(화면 읽기 도구가 내는 것)
    expect([input.value, heard.length, slide.dataset]).toEqual(["30", 0, {}]);
  });

  it("옆으로 밀면 따라온다 — 손잡이를 비켜 잡아도 손잡이가 튀지 않는다", () => {
    const { input, send, slide, centre } = slider();
    const grip = centre() + 12; // 한가운데(132px)에서 12px 비켜 잡음
    send("onPointerDown", grip);
    send("onPointerMove", grip + 3);
    expect(input.value).toBe("30"); // 3px 는 떨림이다
    send("onPointerMove", grip + 60);
    expect([input.value, "pull" in slide.dataset]).toEqual(["50", true]); // 60px = 20
    send("onPointerMove", 2000);
    expect(input.value).toBe("100");
    send("onPointerMove", -2000);
    expect(input.value).toBe("0");
    send("onLostPointerCapture", -2000);
    send("onClick", 200); // 민 뒤에 따라오는 누름은 세지 않는다
    expect([input.value, slide.dataset]).toEqual(["0", {}]);
  });

  it("손잡이를 톡 누르는 것은 아무것도 바꾸지 않는다", () => {
    const { input, heard, send, centre } = slider();
    send("onPointerDown", centre() + 9); send("onClick", centre() + 9);
    expect([input.value, heard.length]).toEqual(["30", 0]);
  });

  it("마우스는 누르는 순간 그 자리로 가고, 누르지 않은 움직임과 오른쪽 단추는 세지 않는다", () => {
    const { input, heard, send, slide } = slider();
    const mouse = { pointerType: "mouse" };
    send("onPointerMove", 300, 300, { ...mouse, buttons: 0 });
    send("onPointerDown", 300, 300, { ...mouse, button: 2 }); send("onClick", 300, 300, mouse);
    expect(heard).toHaveLength(0);
    send("onPointerDown", 42 + 150, 300, mouse);
    expect([input.value, slide.setPointerCapture.mock.calls]).toEqual(["50", [[7]]]);
    send("onPointerMove", 42 + 152, 300, mouse); send("onPointerMove", 42 + 180, 300, mouse); send("onClick", 42 + 180, 300, mouse);
    expect(input.value).toBe("60");
  });

  it("손가락으로 민 것은 계산을 시작한 것으로 세고, 스크립트가 되살린 값은 세지 않는다", () => {
    const { heard, send, input } = slider();
    send("onPointerDown", 282); send("onClick", 282);
    const { inputProps } = useCalculatorMeasurement({ calcType: "home_loan", valid: true, resultKey: 1 });
    const change = (nativeEvent: unknown) => inputProps.onChangeCapture({ type: "change", nativeEvent, target: input } as never);
    change(new Event("input")); // 되살린 값
    expect(interact).not.toHaveBeenCalled();
    change(heard[0]);
    expect(interact).toHaveBeenCalledWith("/home-loan", "home_loan", true);
  });
});

describe("막대의 크기와 순서", () => {
  const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const css = siteCss, source = read("src/components/calc/Slider.tsx");

  it("slideHand 가 찾는 자리에 range 칸과 그린 손잡이가 있고, 폭이 같다", () => {
    const body = source.slice(source.indexOf("<span {...slideHand}"), source.lastIndexOf("</span>"));
    expect(body.indexOf("<input")).toBeLessThan(body.indexOf('className="ms-hand"'));
    expect(body.trimEnd().endsWith('className="ms-slide-run"><i /></span>')).toBe(true);
    // 손잡이의 폭은 스타일 한 곳에만 적는다 — 서버가 그린 금액 막대(MoneySlider)도 같은 규칙과 같은 손을 쓴다
    expect(css).toContain(`.ms-slide { --w: ${KNOB / 16}rem;`);
    expect(source).not.toContain('"--w"');
    const money = read("src/components/pay/MoneySlider.tsx");
    expect(money).toMatch(/<SlideGrip className=\{`ms-slide /);
    expect(money.indexOf("<input className=\"ms-focus-inset\"")).toBeLessThan(money.indexOf('className="ms-hand"'));
    expect(money).toMatch(/<span aria-hidden="true" className="ms-slide-run"><i \/>\{tip && <b>\{tip\}<\/b>\}<\/span>\n\s*<\/SlideGrip>/);
    expect(read("src/components/calc/SlideGrip.tsx")).toContain("<div {...props} {...slideHand} />");
  });

  it("손가락이 닿는 곳은 손잡이 둘레 44px 이상이고, range 칸은 키보드의 것이다", () => {
    // 손잡이 28px(테두리 2px) → 안쪽 24px 에 사방 10px
    expect(css).toContain(".ms-hand ~ .ms-slide-run > i::before { content: \"\"; position: absolute; inset: -0.625rem;");
    expect(24 + 2 * 10).toBeGreaterThanOrEqual(KNOB);
    expect(css).toMatch(/\.ms-slide > \.ms-focus-inset \{[^}]*pointer-events: none;/);
    expect(css).toMatch(/\.ms-slide > \.ms-focus-inset:focus-visible \{[^}]*pointer-events: auto;/);
    expect(css).toMatch(/\.ms-hand, \.ms-hand ~ \.ms-slide-run > i \{[^}]*touch-action: pan-y;/);
  });

  it("뜨는 답은 글자를 치고 있는 칸을 가리지 않는다", () => {
    const pill = read("src/components/calc/LivePill.tsx");
    expect(pill).toContain("typing instanceof HTMLInputElement && near(typing, 4)");
    expect(pill).toContain('addEventListener("focusin", look)');
  });
});
