// /lotto 번호 공 색·입력 이름 가드 (2026-11-15 감사 app-tools-fun-b02-M01·F06, N2-app-tools-fun-04)
//
// - 기본(라이트) 테마에서 21~30 공은 흰 글자 + 연회색(bg-canvas-deeper, 1.40:1), 41~45 공은 흰 글자 + 반투명 파랑(2.60:1)이었다.
//   고정 예시 상자(24·45)가 매 페이지에 보이고, 생성 세트마다 21~30 이 평균 1.33개 나온다.
//   공 크기는 고정(w-8 h-8 / sm:w-12 sm:h-12)이라 색만 바꾸면 아무것도 움직이지 않는다.
// - 포함/제외 숫자 입력에 이름이 없었다(라벨 htmlFor·입력 id 없음).
// 소스 문자열만 읽는다(렌더·광고 요청 없음).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { spellOut } from "./siteCss";

const src = spellOut(readFileSync("src/app/lotto/page.tsx", "utf8").replace(/\r\n/g, "\n"), "src/app/lotto/lotto.css");

describe("/lotto number ball colours", () => {
  const helper = /const getNumberColorClass = [\s\S]*?\n\};/.exec(src)?.[0] ?? "";

  // 2026-12-27: 공의 색을 로또 추첨기와 같은 차례(노랑·파랑·빨강·회색·초록)로 바꾸면서, 색 이름 대신 대비를 직접 셈한다
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  it("finds five solid fills, one for each range of the draw", () => {
    expect([...helper.matchAll(/number <= (\d+)/g)].map((m) => m[1])).toEqual(["10", "20", "30", "40"]);
    expect([...helper.matchAll(/"bg-\[(#[0-9a-f]{6})\] text-\[(#[0-9a-f]{6})\]"/g)]).toHaveLength(5);
  });

  it("the digits stand out from every ball by at least 4.5:1 and no fill is transparent", () => {
    for (const [, fill, ink] of helper.matchAll(/"bg-\[(#[0-9a-f]{6})\] text-\[(#[0-9a-f]{6})\]"/g)) {
      const [low, high] = [luminance(fill), luminance(ink)].sort((a, b) => a - b);
      expect((high + 0.05) / (low + 0.05), `${ink} on ${fill}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(helper).not.toMatch(/bg-[^\s"]+\/\d/);
  });
});

describe("/lotto include/exclude fields have names", () => {
  it.each(["lotto-include", "lotto-exclude"])("label htmlFor %s matches an input id", (id) => {
    expect(src).toContain(`<label htmlFor="${id}"`);
    expect(src.match(new RegExp(`\\bid="${id}"`, "g"))).toHaveLength(1);
    const input = src.slice(src.indexOf(`id="${id}"`) - 40, src.indexOf(`id="${id}"`) + 60);
    expect(input).toContain("<input");
    expect(input).toContain('type="text"');
  });
});
