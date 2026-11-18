// R5 TABLES — 연봉 표 2쪽 히어로 겹침 해소 고정 (RL-40 f4c3f7e0b 의 연봉 표 절반, code19-01)
//
// 표 래퍼가 -mt-20(80px)으로 히어로를 덮는 /table/2026/annual·/table/2027/annual 만 tableOverlap 을 켠다.
// 켜면 위·아래 여백을 옮겨 글만 위로 올리고 히어로 총높이는 그대로다(표·광고 위치 불변):
//   모바일 16 + 80 + 8 + 8 = 종전 40 + 40 + 16 + 16
//   sm 이상 32 + 80 + 16 + 16 = 종전 56 + 56 + 16 + 16
// 월급 표 2쪽은 2026-10-19 에 래퍼를 -mt-8 로 바꿔 따로 풀었으므로 켜지 않는다.
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import TableHero from "@/components/TableHero";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const PX: Record<string, number> = { "2": 8, "4": 16, "8": 32, "10": 40, "14": 56, "20": 80 };

/** class 속성 중 marker 클래스를 가진 첫 요소의 클래스 목록 */
function classList(html: string, marker: RegExp): string[] {
  for (const m of html.matchAll(/class="([^"]*)"/g)) {
    const list = m[1].split(" ").filter(Boolean);
    if (list.some((c) => marker.test(c))) return list;
  }
  return [];
}

function spacing(list: string[], prop: string, bp: "" | "sm:"): number | undefined {
  for (const c of list) {
    if (!c.startsWith(bp + prop + "-")) continue;
    const rest = c.slice((bp + prop + "-").length);
    if (bp === "" && c.includes(":")) continue;
    if (rest in PX) return PX[rest];
  }
  return undefined;
}

/** 위·아래 여백 + 배지·제목 아래 여백 합 (px), 모바일과 sm 이상 */
function verticalBudget(html: string) {
  const section = classList(html, /^border-b$/);
  const badge = classList(html, /^ms-eyebrow$/);
  const h1 = classList(html, /^ms-title$/);
  const at = (bp: "" | "sm:") => {
    const get = (list: string[], prop: string) =>
      (bp === "sm:" ? spacing(list, prop, "sm:") : undefined) ?? spacing(list, prop, "");
    const pt = get(section, "pt") ?? get(section, "py");
    const pb = get(section, "pb") ?? get(section, "py");
    return pt! + pb! + get(badge, "mb")! + get(h1, "mb")!;
  };
  return { mobile: at(""), sm: at("sm:") };
}

describe("TableHero tableOverlap", () => {
  const props = { badgeText: "배지", title: "제목", description: "설명" };
  const render = (extra: Record<string, unknown> = {}) =>
    renderToStaticMarkup(createElement(TableHero, { ...props, ...extra }));

  it("기본값은 종전 클래스 그대로 (py-10 sm:py-14, mb-4)", () => {
    const html = render();
    expect(classList(html, /^border-b$/)).toEqual(expect.arrayContaining(["py-10", "sm:py-14"]));
    expect(classList(html, /^ms-title$/)).toContain("mb-4");
    expect(classList(html, /^ms-eyebrow$/)).toContain("mb-4");
  });

  it("켜면 위 여백을 줄이고 아래 여백을 80px 로 — 여백 합(히어로 총높이)은 모바일·sm 이상 모두 종전과 같다", () => {
    const before = verticalBudget(render());
    const after = verticalBudget(render({ tableOverlap: true }));
    expect(before).toEqual({ mobile: 40 + 40 + 16 + 16, sm: 56 + 56 + 16 + 16 });
    expect(after).toEqual(before);
    // 표 래퍼 -mt-20(80px)을 아래 여백 80px 가 받아 표 위끝이 설명 아래(테두리 1px)에 온다
    expect(classList(render({ tableOverlap: true }), /^border-b$/)).toEqual(
      expect.arrayContaining(["pt-4", "pb-20", "sm:pt-8", "sm:pb-20"])
    );
  });
});

describe("tableOverlap 을 켜는 쪽", () => {
  for (const y of ["2026", "2027"]) {
    it(`/table/${y}/annual 은 켜고 표 래퍼는 -mt-20 그대로`, () => {
      const src = read(`src/app/table/${y}/annual/page.tsx`);
      expect(src).toMatch(/<TableHero\s+tableOverlap\s/);
      expect(src).toContain('<div className="page-width -mt-20 relative z-10">');
    });
    it(`/table/${y}/monthly 는 켜지 않는다 (래퍼 -mt-8 로 이미 해소)`, () => {
      const src = read(`src/app/table/${y}/monthly/page.tsx`);
      expect(src).not.toContain("tableOverlap");
      expect(src).toContain('<div className="page-width -mt-8 relative z-10">');
    });
    for (const t of ["weekly", "hourly"]) {
      it(`/table/${y}/${t} 는 켜지 않는다 (겹침 없음)`, () => {
        expect(read(`src/app/table/${y}/${t}/page.tsx`)).not.toContain("tableOverlap");
      });
    }
  }

  it("가드 QA 의 히어로·표 간격 검사가 연봉 표 제목도 잡는다", () => {
    const qa = read("scripts/qa-calculator-experience.mjs");
    expect(qa.split("/^202[67] (월급|연봉) 실수령액/").length - 1).toBe(2);
  });
});
