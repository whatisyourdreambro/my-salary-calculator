// 큰 금액 칸에 짧게 친 숫자(2026-12-28). 한국 사람은 연봉을 "9500" 이라고 친다. 종전에는 9,500원으로 셈해 세후 8만원이 나왔다.
//  - 다섯 자리까지, 뜻(만원)이 그 칸의 위 끝 안이면 만원으로 읽는다. 여덟 자리를 이어서 치는 사람에게는 아무 일도 없다.
//  - 멈추거나(0.45초), 칸을 떠나거나, Enter 를 누를 때 읽는다. 그 전에는 부모에게 알리지 않는다(9,500원으로 셈한 답이 스치지 않게).
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NumberInputProps } from "@/components/NumberInput";
import { shortManwon } from "@/lib/numberInput";
import { DX_GROUPS, OPI1_MAX_RATE, OPI_LATEST } from "@/app/calc/samsung-bonus/opiData";

// 화면 없이 훅만 흉내 낸다 — numberInputRefLifecycle.test.ts 와 같은 방법. 칸이 기억하는 것(ref)은 한 벌만 쓴다
const memory = vi.hoisted(() => ({ refs: [] as { current: unknown }[], at: 0 }));
vi.mock("react", () => ({
  forwardRef: (render: (props: NumberInputProps, ref: null) => unknown) => (props: NumberInputProps) => { memory.at = 0; return render(props, null); },
  useCallback: (callback: unknown) => callback,
  useEffect: () => {},
  useLayoutEffect: () => {},
  useRef: (initial: unknown) => (memory.refs[memory.at++] ??= { current: initial }),
  useState: (initial: unknown) => [typeof initial === "function" ? initial() : initial, () => {}],
}));
const jsx = (type: unknown, props: unknown) => ({ type, props });
vi.mock("react/jsx-runtime", () => ({ jsx, jsxs: jsx }));
vi.mock("react/jsx-dev-runtime", () => ({ jsxDEV: jsx }));

type Handlers = {
  ref: (element: unknown) => void;
  onChange: (event: unknown) => void;
  onBlur: (event: unknown) => void;
  onKeyDown: (event: unknown) => void;
};

async function field(props: Partial<NumberInputProps>) {
  const { default: NumberInput } = await import("@/components/NumberInput");
  const heard: string[] = [];
  const box = { value: "", selectionStart: 0, selectionEnd: 0, setSelectionRange() {} };
  const { props: on } = (NumberInput as unknown as (p: NumberInputProps) => { props: Handlers })({
    value: "80,000,000", allowDecimal: false, inputMode: "numeric", onChange: (event) => heard.push(event.target.value), ...props,
  });
  on.ref(box);
  const type = (text: string) => { box.value = text; box.selectionStart = box.selectionEnd = text.length; on.onChange({ target: box, currentTarget: box }); };
  return { heard, type, leave: () => on.onBlur({ currentTarget: box }), enter: () => on.onKeyDown({ key: "Enter", currentTarget: box }) };
}

describe("짧은 숫자의 뜻", () => {
  it.each([["9500", 95_000_000], ["4200", 42_000_000], ["12000", 120_000_000], ["400", 4_000_000]])("%s", (typed, won) => {
    expect(shortManwon(typed, 1_000_000_000)).toBe(String(won));
  });
  it("여섯 자리부터, 0, 소수, 위 끝을 넘는 뜻은 그대로 원이다", () => {
    for (const typed of ["420000", "42000000", "0", "", "4200.5", "-4200"]) expect(shortManwon(typed, 1_000_000_000), typed).toBe("");
    expect(shortManwon("2000", 10_000_000)).toBe(""); // 비과세 칸의 2,000만원은 없다
  });
});

describe("칸이 알리는 때", () => {
  beforeEach(() => { memory.refs = []; vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("멈추면 만원으로 읽어 한 번 알린다", async () => {
    const { heard, type } = await field({ manwonTo: 1_000_000_000 });
    for (const text of ["9", "95", "950", "9500"]) type(text);
    expect(heard).toEqual([]);
    vi.advanceTimersByTime(500);
    expect(heard).toEqual(["95000000"]);
  });
  it("여덟 자리를 이어서 치면 원 그대로다", async () => {
    const { heard, type } = await field({ manwonTo: 1_000_000_000 });
    for (const text of ["4", "42", "420", "4200", "42000", "420000", "4200000", "42000000"]) { type(text); vi.advanceTimersByTime(120); }
    vi.advanceTimersByTime(1000);
    expect(heard).toEqual(["420000", "4200000", "42000000"]);
  });
  it("칸을 떠나거나 Enter 를 누르면 기다리지 않는다", async () => {
    for (const act of ["leave", "enter"] as const) {
      memory.refs = [];
      const f = await field({ manwonTo: 1_000_000_000 });
      f.type("4200");
      f[act]();
      expect(f.heard, act).toEqual(["42000000"]);
    }
  });
  it("금액 칸이 아니면 종전 그대로다", async () => {
    const { heard, type } = await field({});
    type("35");
    expect(heard).toEqual(["35"]);
  });
});

describe("삼성 성과급 — DX부문", () => {
  it("지급률은 지난해 표에서 읽고 상한을 넘지 않는다", () => {
    expect(DX_GROUPS.length).toBeGreaterThan(0);
    for (const group of DX_GROUPS) {
      expect(group.rate).toBe(OPI_LATEST.rates.find((row) => row.id === group.id)!.rate);
      expect(group.rate).toBeLessThanOrEqual(OPI1_MAX_RATE);
    }
  });
  it("DX부문에는 특별경영성과급을 더하지 않고, 저장·비교는 DS부문에만 있다", () => {
    const client = readFileSync("src/app/calc/samsung-bonus/Client.tsx", "utf8");
    expect(client).toContain("buPart: 0, saPart: 0, total: 0");
    expect(client).toMatch(/\{!dx && <SavedScenarios/);
  });
});
