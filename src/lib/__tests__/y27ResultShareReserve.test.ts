// 결과 공유 상자(ResultSharePanel) — 서버 HTML 에 최종과 같은 크기의 보이지 않는 자리 (2026-12-25)
// 하이드레이션 뒤 0 → 110~250px 로 나타나 아래 글·광고를 밀던 것을 막는다. 최종 상자의 class·내용은 종전 그대로다.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SharePageContext } from "@/lib/sharePolicy";

const nav = vi.hoisted(() => ({ pathname: "/salary/50000000" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));
const hook = vi.hoisted(() => ({ override: null as null | { pathname: string; context: SharePageContext | null; pending: boolean } }));
vi.mock("@/hooks/useSharePageContext", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/hooks/useSharePageContext")>();
  return { useSharePageContext: () => hook.override ?? real.useSharePageContext() };
});

import ResultSharePanel from "@/components/ResultSharePanel";

const context = (pathname: string): SharePageContext => ({ pathname, canonical: `https://www.moneysalary.com${pathname}`, title: "페이지", notFound: false });
const render = (props: Record<string, unknown> = {}) => renderToStaticMarkup(createElement(ResultSharePanel, { resultKey: "k", title: "내 결과 5,000만원", ...props }));
/** 상자 높이를 정하는 문단·버튼의 글과 여백 class */
const blocks = (html: string) => [...html.matchAll(/<(p|button)[^>]*class="([^"]*)"[^>]*>([^<]+)<\/\1>/g)].map((m) => [m[1], m[2].split(" ").filter((c) => /^(m[tb]-|p[xy]-|min-h|text-(sm|xs)$|border$)/.test(c)).join(" "), m[3]]);

afterEach(() => { hook.override = null; nav.pathname = "/salary/50000000"; });

describe("ResultSharePanel 자리 예약", () => {
  it.each([{}, { showPageShare: false }, { resultIsCurrent: false }])("서버 HTML 의 자리 = 최종 상자와 같은 문단·버튼 %o", (props) => {
    const reserved = render(props);
    hook.override = { pathname: nav.pathname, context: context(nav.pathname), pending: false };
    const final = render(props);
    expect(reserved).toMatch(/^<section aria-hidden="true" data-cls-reserve="result-share" class="rounded-2xl border border-slate-200 bg-white p-4 /);
    expect(reserved).toMatch(/^<section[^>]* invisible">/);
    expect(final).not.toContain("data-cls-reserve");
    expect(final).toContain("data-result-share-panel");
    expect(blocks(reserved)).toEqual(blocks(final));
    // 결과 값과 누를 수 있는 단추는 자리표시에 없다
    expect(reserved).not.toContain("5,000만원");
    expect(reserved).not.toMatch(/<button(?![^>]*disabled)/);
  });

  it("최종에 없는 자리는 잡지 않는다 — 공유 제외 경로, 정본이 맞지 않는 쪽", () => {
    nav.pathname = "/dashboard";
    expect(render()).toBe("");
    hook.override = { pathname: "/salary/50000000", context: null, pending: false };
    expect(render()).toBe("");
  });
});
