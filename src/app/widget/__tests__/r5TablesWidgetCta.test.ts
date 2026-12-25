// R5 TABLES — N2-app-data-pages-06 (3): 임베드 위젯 다크 모드 CTA 글자 대비 (app-data-pages-b05-F01, 2026-11-18)
import { describe, expect, it } from "vitest";

describe("(3) 위젯 CTA 다크 모드 대비", () => {
  const RULE = "@media (prefers-color-scheme: dark) { .cta { color: #0f172a; } }";
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

  it("짙은 글자는 다크 강조색 위에서 AA(4.5:1)를 넘고, 종전 흰 글자는 못 넘는다", () => {
    expect(ratio("#0f172a", "#5b8bff")).toBeGreaterThan(4.5);
    expect(ratio("#ffffff", "#5b8bff")).toBeLessThan(4.5);
  });

  it.each([
    ["salary", () => import("../salary/route")],
    ["year-end-tax", () => import("../year-end-tax/route")],
    ["severance (공용 WIDGET_STYLE)", () => import("../severance/route")],
    ["dsr (공용 WIDGET_STYLE)", () => import("../dsr/route")],
  ] as const)("/widget/%s 문서에 다크 모드 CTA 규칙이 있고 라이트 모드 흰 글자는 그대로", async (_name, load) => {
    const html = await (await (await load()).GET()).text();
    expect(html).toContain(RULE);
    expect(html).toMatch(/\.cta \{[^}]*color: #fff;/);
    // 우선순위가 같은 규칙이라 뒤에 와야 이긴다
    expect(html.indexOf(RULE)).toBeGreaterThan(html.search(/\.cta \{[^}]*color: #fff;/));
    // 위 대비 계산에 쓴 강조색이 이 문서의 다크 모드 버튼 배경과 같다
    expect(html).toMatch(/\.cta \{[^}]*background: var\(--accent\);/);
    const dark = html.slice(html.indexOf("@media (prefers-color-scheme: dark)"));
    expect(/--accent: (#[0-9a-f]{6});/.exec(dark)?.[1]).toBe("#5b8bff");
  });
});
