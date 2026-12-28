// 마지막 확인(2026-12-29)에서 찾아 고친 것들이 되돌아오지 않게 지킨다.
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { shortManwon } from "@/lib/numberInput";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

describe("늦게 받는 스타일 파일이 화면을 붙들지 않는다", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  type Link = { rel: string; href: string; _p?: Promise<void>; onload?: () => void; onerror?: () => void };
  const page = () => {
    const links: Link[] = [];
    vi.stubGlobal("document", { createElement: () => ({}), head: { append: (link: Link) => links.push(link) } });
    return links;
  };

  it("Next 가 리액트 트리에 넣던 일을 보통의 <link> 로 바꾸고, 다 받은 다음에 알린다", async () => {
    const links = page();
    const old = vi.fn(() => Promise.resolve());
    vi.stubGlobal("_N_E_STYLE_LOAD", old);
    await import("@/lib/lateCssLoader");
    const load = (globalThis as unknown as { _N_E_STYLE_LOAD: (href: string) => Promise<void> })._N_E_STYLE_LOAD;
    expect(load).not.toBe(old);
    let ready = false;
    const done = load("/_next/static/css/a.css").then(() => { ready = true; });
    expect(old).not.toHaveBeenCalled();
    expect(links).toHaveLength(1);
    expect(links[0]).toMatchObject({ rel: "stylesheet", href: "/_next/static/css/a.css" });
    // 오는 동안에는 리액트가 알아보는 표시(_p)가 달려 있고, 다 오면 뗀다
    expect(links[0]._p).toBeInstanceOf(Promise);
    await Promise.resolve();
    expect(ready).toBe(false);
    links[0].onload!();
    await done;
    expect(ready).toBe(true);
    expect(links[0]).not.toHaveProperty("_p");
  });

  it("못 받아도 기능은 열린다(모양만 없다)", async () => {
    const links = page();
    const { loadStyle } = await import("@/lib/lateCssLoader");
    const done = loadStyle("/x.css");
    links[0].onerror!();
    await expect(done).resolves.toBeUndefined();
  });

  it("모든 쪽에 실리는 MotionRuntime 이 불러오고, Next 의 그 자리(_N_E_STYLE_LOAD)가 아직 있다", () => {
    expect(read("src/components/motion/MotionRuntime.tsx")).toContain('import "@/lib/lateCssLoader";');
    // Next 를 올릴 때 이름이 바뀌면 고친 것이 조용히 꺼진다 → 여기서 알게 한다
    expect(read("node_modules/next/dist/client/components/app-router.js")).toContain("globalThis._N_E_STYLE_LOAD = function");
    expect(read("node_modules/next/dist/build/webpack/config/blocks/css/index.js")).toContain("typeof _N_E_STYLE_LOAD === 'function'");
  });

  it("간이 계산기는 마지막에 친 글에 새 칸을 합친다(다시 그리기 전에 친 칸이 지워지지 않게)", () => {
    const view = read("src/components/SimpleCalculatorView.tsx");
    expect(view).toContain("const raw = { ...latest.current, [name]: cleaned };");
    expect(view).not.toContain("{ ...rawInputs, [name]");
  });
});

describe("몇만 원을 정말로 적는 칸", () => {
  it("다섯 자리는 원 그대로, 네 자리까지만 만원으로 읽는다", () => {
    for (const typed of ["10000", "30000", "50000", "99999"]) expect(shortManwon(typed, 100_000_000), typed).toBe("");
    expect(shortManwon("9999", 100_000_000)).toBe("99990000");
    expect(shortManwon("12000", 1_000_000_000)).toBe("120000000"); // 연봉 칸의 1억 2,000만원
  });
  it("기부금·월 적금·배당금·이자·매매 차익·할부 원금 칸의 끝이 1억을 넘지 않는다", () => {
    expect(read("src/app/donation-tax-credit-2026/Client.tsx")).toMatch(/id=\{`dtc-\$\{f\.key\}`\}\s+manwonTo=\{100_000_000\}/);
    expect(read("src/app/savings-interest-2026/SavingsInterestClient.tsx")).toContain('manwonTo={product === "savings" ? 10_000_000 : 5_000_000_000}');
    expect(read("src/components/calculators/DepositCalculator.tsx")).toContain('manwonTo={type === "savings" ? 10_000_000 : 5_000_000_000}');
    for (const [file, ids] of [["dividend-tax", ["dividend-tax-dividend", "dividend-tax-interest"]], ["stock-tax", ["stock-tax-profit", "stock-tax-loss"]], ["installment", ["installment-principal"]]] as const) {
      const source = read(`src/app/tools/finance/${file}/page.tsx`);
      for (const id of ids) expect(source, id).toMatch(new RegExp(`id="${id}"[^\\n]*shortTo=\\{100_000_000\\}`));
    }
    // 예시가 0원인 칸(수수료·이전 비용)은 "3000" 을 3,000원으로 둔다
    expect(read("src/components/SimpleCalculatorView.tsx")).toContain("field.defaultValue > 0 ? scale[1] * 5 : undefined");
  });
});

describe("기다리던 답과 그림", () => {
  it("조금 걸친 채로 멈춰도 잠깐 뒤에 보인다", () => {
    expect(read("src/hooks/useShow.ts")).toContain("linger = linger || window.setTimeout(show, LINGER)");
    expect(read("src/lib/motion/scene.ts")).toContain("if (intersectionRect.height) linger(target);");
  });
  it("숫자 드럼의 높이를 em 으로 적지 않는다 — 글자를 키운 휴대폰에서 금액의 아래 절반이 잘렸다", () => {
    const rule = /\.ms-reels \{([^}]*)\}/.exec(read("src/components/motion/figures.css"))![1];
    expect(rule).not.toMatch(/(?:^|;)\s*(?:max-)?height:/);
    expect(read("src/components/motion/figures.css")).toContain('.ms-reels > i::after { content: "0"; visibility: hidden; }');
  });
});

describe("광고 가까이에 누르는 것을 두지 않는다", () => {
  it("비교 쪽의 '회사 바꾸기'는 첫 광고 위쪽, 제목 앞에 있다", () => {
    const page = read("src/app/salary-db/compare/[slug]/page.tsx");
    const at = page.indexOf("회사 바꾸기\n");
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(page.indexOf("<h1 "));
    expect(page.indexOf("회사 바꾸기\n", at + 1)).toBe(-1);
  });
});

it("시험 파일이 보는 폴더가 비어 있지 않다", () => { expect(readdirSync("src/lib/motion").length).toBeGreaterThan(5); });
