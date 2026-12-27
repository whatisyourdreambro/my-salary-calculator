// 계산기 칸의 값을 이 탭에만 남겨 두었다가 되살린다 (2026-12-27, 구역 D)
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hooks = vi.hoisted(() => ({ ref: null as { current: unknown } | null, effect: null as (() => void) | null }));
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useRef: (initial: unknown) => (hooks.ref ??= { current: initial }),
  useEffect: (run: () => void) => { hooks.effect = run; },
}));
import { useKept } from "@/hooks/useKept";

const store = new Map<string, string>();
/** 칸 하나 — 그 값으로 한 번 그리고 효과까지 돌린다 */
const Field = (value: string, restore = vi.fn()) => { useKept("vp-salary", value, restore); hooks.effect!(); return restore; };
const open = () => { hooks.ref = null; };

describe("useKept", () => {
  beforeEach(() => {
    open(); store.clear();
    vi.stubGlobal("location", { pathname: "/calc/vacation-pay" });
    vi.stubGlobal("sessionStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it("바꾸기 전에는 아무것도 남기지 않고, 바꾼 값은 쪽과 칸의 이름으로 남긴다", () => {
    expect(Field("48,000,000")).not.toHaveBeenCalled();
    expect(store.size).toBe(0);
    Field("52,000,000");
    expect([...store]).toEqual([["moneysalary:field:/calc/vacation-pay:vp-salary", "52,000,000"]]);
  });
  it("돌아오면 넣었던 값을 되살리고, 다른 쪽의 같은 칸에는 넣지 않는다", () => {
    Field("48,000,000"); Field("52,000,000");
    open();
    expect(Field("48,000,000")).toHaveBeenCalledWith("52,000,000");
    open(); vi.stubGlobal("location", { pathname: "/calc/ordinary-wage" });
    expect(Field("48,000,000")).not.toHaveBeenCalled();
  });
  it("저장할 수 없는 브라우저에서도 조용히 지나간다", () => {
    vi.stubGlobal("sessionStorage", { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); } });
    expect(() => { Field("1"); Field("2"); }).not.toThrow();
  });
});
