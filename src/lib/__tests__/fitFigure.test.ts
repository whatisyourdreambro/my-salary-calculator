// 큰 금액은 휴대폰에서도 한 줄이다 (2026-12-27): 글자 수로 정한 크기가 칸을 넘지 않고, 쓰는 곳은 줄 높이까지 고정한다.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fitFigure } from "@/lib/fitFigure";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

describe("fitFigure", () => {
  const size = (text: string, around: number, width: number) => {
    const [, max, rest, em] = /^min\(([\d.]+)rem, calc\(\(100vw - ([\d.]+)rem\) \/ ([\d.]+)\)\)$/.exec((fitFigure(text, around) as Record<string, string>)["--fit"])!;
    return { px: Math.min(Number(max) * 16, (width - Number(rest) * 16) / Number(em)), em: Number(em) };
  };

  it("320px 부터 어느 폭에서도, 금액이 억·조가 되어도 칸을 넘지 않는다", () => {
    for (const text of ["0", "181,367", "7,621,099원", "19,279,133", "1,234,567,890", "123,456,789,012"]) for (let width = 320; width <= 640; width += 20) {
      const { px, em } = size(text, 8, width);
      expect(px * em, `${text} ${width}`).toBeLessThanOrEqual(width - 128 + 0.5);
      expect(px).toBeLessThanOrEqual(48);
    }
    expect(size("181,367", 8, 390).px).toBe(48); // 짧은 금액은 종전 크기 그대로
  });

  it("쓰는 곳은 줄바꿈을 막고 줄 높이를 고정한다 — 금액이 바뀌어도 아래 광고가 움직이지 않는다", () => {
    const users = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx") && read(join("src", file)).includes("var(--fit)"));
    // 2026-12-27: 계산기들은 공용 답 판(AnswerHead·ToolAnswer)을 거쳐 쓴다
    expect(users.length).toBeGreaterThanOrEqual(2);
    for (const file of users) for (const [line] of read(join("src", file)).matchAll(/^.*var\(--fit\).*$/gm)) {
      expect(line, file).toContain("whitespace-nowrap");
      expect(line, file).toMatch(/leading-(?:\[[\d.]+rem\]|\d+)/);
      expect(line, file).toContain("fitFigure(");
    }
  });
});
