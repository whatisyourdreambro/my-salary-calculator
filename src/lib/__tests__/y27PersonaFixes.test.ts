// 다섯 사람(회사를 찾는 사람·삼성 직원·이직하는 사람·큰 글씨를 쓰는 사람·자판만 쓰는 사람)으로 써 보고 고친 것 (2026-12-28).
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BIG_TEXT, markBigText } from "@/lib/bigText";
import { searchEntries } from "@/lib/searchLight";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const sources = readdirSync("src", { recursive: true, encoding: "utf8" }).map((file) => `src/${file.replace(/\\/g, "/")}`).filter((file) => /\.(tsx?|css)$/.test(file) && !file.includes("__tests__"));

describe("찾는 말", () => {
  it("두 회사를 나란히 치면 두 곳을 고른 채로 비교하는 쪽이 맨 위다", () => {
    const cases: [string, string][] = [
      ["네이버 카카오", "#naver-vs-kakao"], ["네이버 vs 카카오", "#naver-vs-kakao"], ["카카오랑 네이버 비교", "#kakao-vs-naver"],
      ["한화오션 삼성중공업", "#hanwha-ocean-vs-samsung-heavy"], ["현대차 기아", "#hyundai-vs-kia"], ["삼성전자 하이닉스 연봉 비교", "#samsung-electronics-vs-sk-hynix"],
    ];
    for (const [query, hash] of cases) expect(searchEntries(query)[0]?.href, query).toBe(`/company/compare${hash}`);
  });

  it("한 회사의 이름은 둘로 나누지 않는다", () => {
    for (const query of ["삼성전자", "현대모비스", "HD현대중공업", "KB국민은행", "SK하이닉스", "LG에너지솔루션", "삼성바이오로직스", "한국전력공사", "네이버웹툰"]) {
      expect(searchEntries(query).some((entry) => entry.href.startsWith("/company/compare#")), query).toBe(false);
    }
  });

  it("회사 비교·연봉 비교·명예퇴직·오퍼로도 맞는 쪽이 맨 위다", () => {
    const top = (query: string) => searchEntries(query)[0]?.href;
    for (const query of ["회사 비교", "연봉 비교", "기업 비교", "두 회사 비교"]) expect(top(query), query).toBe("/company/compare");
    for (const query of ["명예퇴직", "명퇴"]) expect(top(query), query).toBe("/calc/voluntary-retirement");
    for (const query of ["오퍼", "오퍼 비교", "이직"]) expect(top(query), query).toBe("/calc/offer-compare");
  });
});

describe("큰 글씨", () => {
  afterEach(() => vi.unstubAllGlobals());
  const page = (width: number) => {
    const marks: string[] = [];
    const node = (tag: string) => tag === "canvas" ? { getContext: () => ({ font: "", measureText: () => ({ width: 100 }) }) } : { textContent: "", style: {}, offsetWidth: width, remove: () => marks.push("removed") };
    vi.stubGlobal("document", { createElement: node, body: { append: () => {} }, documentElement: { setAttribute: (name: string) => marks.push(name) } });
    markBigText();
    return marks;
  };

  it("글자만 키운 휴대폰에서만 표시를 단다", () => {
    expect(page(100)).toEqual(["removed"]);
    expect(page(100 * BIG_TEXT)).toEqual(["removed"]);
    expect(page(140)).toEqual(["data-big-text", "removed"]);
  });

  it("그림을 그릴 수 없는 브라우저에서도 멈추지 않는다", () => {
    vi.stubGlobal("document", { createElement: () => { throw new Error("blocked"); } });
    expect(() => markBigText()).not.toThrow();
  });

  it("표시를 보는 규칙은 늦게 오는 late.css 에, 휴대폰 폭에만 있다", () => {
    const users = sources.filter((file) => file.endsWith(".css") && read(file).includes("data-big-text"));
    expect(users).toEqual(["src/app/late.css"]);
    const css = read("src/app/late.css");
    expect(css.slice(0, css.indexOf("[data-big-text]")).lastIndexOf("@media (max-width: 639.98px) {")).toBeGreaterThan(-1);
  });
});

describe("Tailwind 가 엉뚱한 곳에 만드는 빈 칸", () => {
  it("before:·after: 뒤에 globals.css 의 :where() 묶음에 든 바탕색 이름을 쓰지 않는다", () => {
    // globals.css 의 :where(.bg-primary, .bg-electric) 같은 묶음은 before: 를 붙인 순간 묶음 전체가 ::before 로 한 벌 더 생긴다(content: "" 까지)
    const grouped = new Set([...read("src/app/globals.css").matchAll(/:where\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/\.(bg-[a-z-]+)/g)].map((name) => name[1])));
    expect(grouped.has("bg-primary")).toBe(true);
    const bad = sources.filter((file) => file.endsWith(".tsx")).flatMap((file) => [...read(file).matchAll(/(?:before|after):(bg-[a-z-]+)(?=[\s"'`])/g)].filter((m) => grouped.has(m[1])).map((m) => `${file}: ${m[0]}`));
    expect(bad).toEqual([]);
  });
});
