// /calc/severance-vs-pension 결과 카드 글자 대비 (2026-11-15 감사 calc-04-F10)
// 종전: #10B981 위 흰 금액 2.54:1, 70% 흰 라벨 1.91:1, 60% 흰 설명 1.73:1, 흰 카드 #7A9AB5 2.95:1, #94A3B8 2.56:1.
// 색만 바꾼다(글자 크기·간격 그대로 — 광고 위치 무관). 10~12px 글자라 WCAG AA 4.5:1 이상.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const client = readFileSync(resolve(process.cwd(), "src/app/calc/severance-vs-pension/Client.tsx"), "utf8");

type Rgb = [number, number, number];
const hex = (h: string): Rgb => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const over = (fg: Rgb, alpha: number, bg: Rgb): Rgb =>
  fg.map((c, i) => c * alpha + bg[i] * (1 - alpha)) as Rgb;
const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const WHITE = hex("#FFFFFF");

describe("결과 네 줄의 글자 대비 4.5:1 이상 (calc-04-F10)", () => {
  // 2026-12-27: 색 있는 카드 넷을 흰 바탕의 네 줄로 바꿨다 — 연금 수령 둘은 막대만 초록(#047857)이고 글자는 토큰 색이다
  it("글자는 남색·짙은 회청색 토큰만, '가장 많음' 표시는 파랑 위 흰 글자", () => {
    expect(client.match(/pension: true/g)).toHaveLength(2);
    expect(client).toContain('color={way.pension ? "#047857" : "var(--pay-net)"}');
    for (const old of ["#10B981", "#7A9AB5", "#94A3B8", "rgba(255,255,255,0.6)", "rgba(255,255,255,0.7)"]) expect(client).not.toContain(old);
    expect(client).not.toMatch(/text-(faint-blue|\[10px\]|\[11px\])/);
    expect(contrast(WHITE, hex("#0145F2"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(WHITE, hex("#047857"))).toBeGreaterThanOrEqual(3); // 막대(글자 아님)
    expect(contrast(hex("#065F46"), hex("#ECFDF5"))).toBeGreaterThanOrEqual(4.5); // 절세 효과 상자
  });

  it("종전 값은 실제로 4.5:1 미만이었다 (계산식 확인)", () => {
    expect(contrast(WHITE, hex("#10B981"))).toBeCloseTo(2.54, 2);
    expect(contrast(over(WHITE, 0.6, hex("#10B981")), hex("#10B981"))).toBeLessThan(2);
    expect(contrast(hex("#94A3B8"), WHITE)).toBeCloseTo(2.56, 2);
  });
});
