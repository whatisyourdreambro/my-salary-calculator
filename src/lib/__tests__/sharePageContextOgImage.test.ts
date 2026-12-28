// B38 (owner approval 2026-11-01, item 8): useSharePageContext reads the head's og:image and follows in-place
// content changes. Offline: React's store hook and the DOM are minimal stubs (no jsdom, no network, no browser).
import { afterEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({
  subscribe: null as null | ((listener: () => void) => () => void),
  getSnapshot: null as null | (() => unknown),
}));
/** 지금 보는 쪽 */
const at = vi.hoisted(() => ({ path: "/salary-db/samsung-electronics" }));
vi.mock("react", async (original) => ({
  ...await original<typeof import("react")>(),
  useEffect: () => {},
  useSyncExternalStore: (subscribe: (listener: () => void) => () => void, getSnapshot: () => unknown) => {
    store.subscribe = subscribe;
    store.getSnapshot = getSnapshot;
    return getSnapshot();
  },
}));
vi.mock("next/navigation", () => ({ usePathname: () => at.path }));

import { useSharePageContext } from "@/hooks/useSharePageContext";

const ORIGIN = "https://www.moneysalary.com";
const head = { og: null as string | null, canonical: `${ORIGIN}/salary-db/samsung-electronics` };

class FakeObserver {
  static last: FakeObserver | undefined;
  callback: () => void;
  options: MutationObserverInit | undefined;
  constructor(callback: () => void) {
    this.callback = callback;
    FakeObserver.last = this;
  }
  observe(_target: unknown, options: MutationObserverInit) { this.options = options; }
  disconnect() {}
}

function stubDom() {
  vi.stubGlobal("MutationObserver", FakeObserver);
  vi.stubGlobal("window", { location: { get pathname() { return at.path; } }, addEventListener: () => {}, removeEventListener: () => {} });
  vi.stubGlobal("document", {
    title: "삼성전자 연봉 | 머니샐러리",
    documentElement: {},
    querySelector: (selector: string) => {
      if (selector === 'link[rel="canonical"]') return { href: head.canonical };
      if (selector === 'meta[property="og:image"]') return head.og === null ? null : { content: head.og };
      return null;
    },
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("쪽을 옮긴 직후의 공유·즐겨찾기 자리 (2026-12-28)", () => {
  it("새 쪽의 head 가 올 때까지 자리를 잡고, 오지 않으면 거둔다 — 처음 열린 쪽은 기다리지 않는다", () => {
    vi.useFakeTimers();
    stubDom();
    useSharePageContext();
    const listener = vi.fn();
    const unsubscribe = store.subscribe!(listener);
    try {
      expect(useSharePageContext()).toMatchObject({ pending: false, context: { pathname: at.path } });
      // 처음 열린 쪽에서 정본이 어긋나면 곧바로 '없음'이다(종전 그대로)
      head.canonical = `${ORIGIN}/salary-db/other`;
      FakeObserver.last!.callback();
      expect(useSharePageContext()).toMatchObject({ pending: false, context: null });
      // 링크로 옮겼다: 주소는 새 쪽, head 는 아직 앞 쪽
      head.canonical = `${ORIGIN}/salary-db/samsung-electronics`;
      at.path = "/salary-db/kakao";
      // 새 쪽이 처음 그려질 때(아직 다시 읽기 전)부터 자리가 있다
      expect(useSharePageContext()).toMatchObject({ pending: true, context: null });
      FakeObserver.last!.callback();
      expect(useSharePageContext()).toMatchObject({ pending: true, context: null });
      // 1.5초가 지나도 맞지 않으면 스스로 다시 그리게 해 자리를 거둔다
      listener.mockClear();
      vi.advanceTimersByTime(1600);
      expect(listener).toHaveBeenCalledTimes(1);
      expect(useSharePageContext()).toMatchObject({ pending: false, context: null });
      head.canonical = `${ORIGIN}/salary-db/kakao`;
      FakeObserver.last!.callback();
      expect(useSharePageContext()).toMatchObject({ pending: false, context: { pathname: "/salary-db/kakao" } });
      // 공유하지 않는 쪽으로 옮기면 자리도 잡지 않는다
      at.path = "/dashboard";
      FakeObserver.last!.callback();
      expect(useSharePageContext()).toMatchObject({ pending: false, context: null });
    } finally {
      unsubscribe();
      vi.useRealTimers();
      at.path = "/salary-db/samsung-electronics";
      head.canonical = `${ORIGIN}/salary-db/samsung-electronics`;
    }
  });
});

describe("useSharePageContext og:image snapshot (B38)", () => {
  it("reads meta og:image and refreshes when only its content attribute changes", () => {
    stubDom();
    head.og = `${ORIGIN}/api/og?type=company&name=${encodeURIComponent("삼성전자")}`;
    // Nothing is read before the store subscribes (SSR and the hydration render).
    expect(useSharePageContext().context).toBeNull();
    const listener = vi.fn();
    const unsubscribe = store.subscribe!(listener);
    try {
      expect(FakeObserver.last!.options).toMatchObject({ attributes: true, childList: true, subtree: true });
      expect(FakeObserver.last!.options!.attributeFilter).toEqual(expect.arrayContaining(["href", "data-page-state", "content"]));
      expect(listener).toHaveBeenCalledTimes(1);
      expect(useSharePageContext().context).toMatchObject({ pathname: "/salary-db/samsung-electronics", ogImage: head.og });

      head.og = `${ORIGIN}/api/og?type=company&name=SK`;
      FakeObserver.last!.callback();
      expect(listener).toHaveBeenCalledTimes(2);
      expect(useSharePageContext().context?.ogImage).toBe(`${ORIGIN}/api/og?type=company&name=SK`);

      // An unchanged head does not notify again.
      FakeObserver.last!.callback();
      expect(listener).toHaveBeenCalledTimes(2);

      head.og = null;
      FakeObserver.last!.callback();
      expect(useSharePageContext().context?.ogImage).toBeNull();
    } finally {
      unsubscribe();
    }
  });
});
