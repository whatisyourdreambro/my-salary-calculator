// 읽는 글의 형광펜·막대 표시(src/lib/readingMarks.ts, 2026-12-27) — 글자를 바꾸지 않고, 고른 곳이 말이 되는지 본다.
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import PenText from "@/components/PenText";
import { koGuides } from "@/lib/guidesContent";
import { guideSupplements } from "@/lib/guides/supplements";
import { fitPhoneTables } from "@/lib/phoneTables";
import { barColumn, barTables, cellValue, figureParts, figureSpans, markFigures, readingMarks, sectionsWithTable } from "@/lib/readingMarks";

const hits = (text: string, max?: number) => figureParts(text, max).filter((part) => part[1]).map((part) => part[0]);
const plain = (html: string) => html.replace(/<[^>]*>/g, "");
const tagsOf = (html: string) => html.replace(/<i class="ms-cell-bar"[^>]*><\/i>/g, "").replaceAll(' data-ms-pen=""', "").replaceAll(' data-ms-bars=""', "");

describe("한 줄 글의 금액", () => {
  it("형광펜 조각이 든 문단은 1px 넓다 — 조각마다 폭이 1/64px 씩 올림되어, 꼭 맞던 줄이 넘치면 아래 광고가 한 줄 내려간다", () => {
    const uses = readdirSync("src", { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx") && !file.includes("PenText"))
      .flatMap((file) => [...readFileSync(`src/${file}`, "utf8").matchAll(/<(\w+)([^<>]*)>\s*<Pen(?:Text|Marks)\b/g)].map((m) => [file.replaceAll("\\", "/"), m[2]]));
    expect(uses.length).toBeGreaterThanOrEqual(6);
    for (const [file, attributes] of uses) expect(attributes, file).toMatch(/className="[^"]*\bms-pens\b/);
    expect(readFileSync("src/components/guides/article.css", "utf8")).toContain(".ms-pens, .prose > :is(p, ul, ol, blockquote) { margin-inline-end: -1px; }");
  });

  it("금액과 비율을 단위까지 통째로 짚고, 날짜·사람 수·낱말 속 숫자는 짚지 않는다", () => {
    expect(hits("사무직 사원급 4,135만·대리 5,404만·과장 7,546만·부장 9,255만원(2024년 추정).")).toEqual(["4,135만", "5,404만", "7,546만", "9,255만원"]);
    expect(hits("현대로템 1억 2,000만원, 매출 3조 5,000억원, 지급률 150~200%")).toEqual(["1억 2,000만원", "3조 5,000억원", "150~200%"]);
    expect(hits("2026년 12월 25일에 3만 명이 5곳에서 10만 가구를")).toEqual([]);
    expect(hits("월급 10,700원과 2.2%")).toEqual(["10,700원", "2.2%"]);
    // 뒤에 원이 없는 금액은 빈칸을 물고 가지 않는다
    expect(hits("30억 초과")).toEqual(["30억"]);
  });

  it("같은 단위끼리의 둘 사이는 하나로 짚고, 다른 단위가 이어지면 따로 짚는다", () => {
    expect(hits("최대 300만~500만원, 세액공제 13.2%~16.5%, 총급여 1.7억~2억부터")).toEqual(["300만~500만원", "13.2%~16.5%", "1.7억~2억"]);
    expect(hits("1억 이하 10%~30억 초과 50%")).toEqual(["1억", "10%", "30억", "50%"]);
  });

  it("세는 말과 첫 글자만 같은 낱말 앞의 금액은 짚는다 — '1억부터'·'30억 자산'·'88% 부담'", () => {
    expect(hits("1억부터, 30억 자산, 5억 배당")).toEqual(["1억", "30억", "5억"]);
    expect(hits("회사 88% 부담, 10% 개선")).toEqual(["88%", "10%"]);
    expect(hits("3만 부와 5만 개, 2천 건")).toEqual([]);
  });

  it("자리만 숫자로 넘겨도 같은 곳을 짚는다 — 앞에 나온 같은 글자에 속지 않는다", () => {
    const text = "3만 명 가운데 3만원을 낸 사람은 16.5%";
    const spans = figureSpans(text);
    expect(spans).toHaveLength(4);
    expect([text.slice(spans[0], spans[1]), text.slice(spans[2], spans[3])]).toEqual(["3만원", "16.5%"]);
    expect(figureSpans("금액이 없는 글")).toEqual([]);
  });

  it("다섯을 넘으면 앞의 넷만 — 다섯까지는 하나를 남기지 않고 다 짚는다", () => {
    expect(hits("1% 2% 3% 4% 5%")).toHaveLength(5);
    expect(hits("1% 2% 3% 4% 5% 6%")).toHaveLength(4);
  });

  it("조각을 이으면 원래 글이고, 화면의 태그에는 여백을 만드는 클래스가 없다", () => {
    for (const { description } of koGuides) expect(figureParts(description).map((part) => part[0]).join("")).toBe(description);
    const html = renderToStaticMarkup(createElement("p", null, createElement(PenText, null, "연 600만원까지 16.5%")));
    expect(html).toBe('<p>연 <mark data-ms-scene="load" data-ms-pen="" style="--ms-i:0">600만원</mark>까지 <mark data-ms-scene="load" data-ms-pen="" style="--ms-i:1">16.5%</mark></p>');
  });
});

describe("본문의 형광펜", () => {
  it("한 덩이에 하나, 한 구역에 셋까지. 질문·차례·이름표·날짜·링크·긴 글·표는 칠하지 않는다", () => {
    const pen = (html: string) => [...markFigures(html).matchAll(/<strong data-ms-pen="">(.*?)<\/strong>/g)].map((m) => m[1]);
    expect(pen("<p><strong>연 600만원</strong>과 <strong>900만원</strong></p>")).toEqual(["연 600만원"]);
    expect(pen("<h2>가</h2><p><strong>1%</strong></p><p><strong>2%</strong></p><p><strong>3%</strong></p><p><strong>4%</strong></p><h2>나</h2><p><strong>5%</strong></p>")).toEqual(["1%", "2%", "3%", "5%"]);
    for (const label of ["Q. 월 300만원이면?", "① 100만원", "1단계 100만원", "월 100만원:", "2026.12.25", "재직자"]) expect(pen(`<p><strong>${label}</strong></p>`), label).toEqual([]);
    expect(pen('<p><a href="/x"><strong>월 100만원</strong></a></p>')).toEqual([]);
    expect(pen(`<p><strong>${"가".repeat(35)} 100만원</strong></p>`)).toEqual([]);
    expect(pen("<table><tr><td><p><strong>100만원</strong></p></td></tr></table>")).toEqual([]);
  });
});

describe("표의 막대", () => {
  it("칸 하나에 금액이나 비율 하나만 있을 때만 값으로 읽는다", () => {
    expect(cellValue("약 2억 9,000만원")).toEqual({ unit: "won", value: 290_000_000 });
    expect(cellValue("2,236,300원")).toEqual({ unit: "won", value: 2_236_300 });
    expect(cellValue("월 1.05억원")).toEqual({ unit: "won", value: 105_000_000 });
    expect(cellValue("16.5%")).toEqual({ unit: "percent", value: 16.5 });
    for (const text of ["", "-", "—", "3명", "2025", "3,635만원 세후 269만", "30% (최대)", "100만~200만원", "1월 30일"]) expect(cellValue(text), text).toBeNull();
  });

  it("세후 칸이 앞서고, 단위가 섞였거나 값이 비슷비슷하거나 셋이 안 되면 두지 않는다", () => {
    const rows = [["사원", "4,000만원", "290만원"], ["대리", "5,000만원", "360만원"], ["과장", "8,000만원", "540만원"]];
    expect(barColumn(["직급", "평균 연봉", "세후 월급"], rows)).toMatchObject({ column: 2 });
    expect(barColumn(["직급", "세후 월급", "평균 연봉"], rows)).toMatchObject({ column: 1 });
    expect(barColumn(["구간", "세율", "누진공제"], [["가", "6%", "10만원"], ["나", "15%", "126만원"], ["다", "24%", "576만원"]])).toMatchObject({ column: 1 });
    expect(barColumn(["가", "나"], [["a", "10%"], ["b", "20만원"], ["c", "30%"]])).toBeNull();
    expect(barColumn(["가", "나"], [["a", "95%"], ["b", "98%"], ["c", "100%"]])).toBeNull();
    expect(barColumn(["가", "나"], [["a", "10%"], ["b", "100%"]])).toBeNull();
  });

  it("막대 길이는 가장 큰 값으로 나눈 몫이고, 모르는 칸과 0 에는 두지 않는다. 칸을 합친 표는 그대로다", () => {
    const row = (name: string, value: string) => `<tr><td>${name}</td><td class="p-3">${value}</td></tr>`;
    const table = (body: string) => `<table class="ms-tight-table"><thead><tr><th>이름</th><th>금액</th></tr></thead><tbody>${body}</tbody></table>`;
    const html = barTables(table(row("a", "100만원") + row("b", "25만원") + row("c", "0원") + row("d", "50만원")));
    expect(html.startsWith('<table data-ms-bars="" class="ms-tight-table">')).toBe(true);
    expect([...html.matchAll(/--v:([\d.]+)"><\/i>([^<]*)/g)].map((m) => [m[1], m[2]])).toEqual([["1.000", "100만원"], ["0.250", "25만원"], ["0.500", "50만원"]]);
    expect(html).toContain('<td class="p-3"><i class="ms-cell-bar" data-ms-bar="" style="--v:1.000"></i>100만원</td>');
    const joined = table(`<tr><td colspan="2">묶음</td></tr>${row("a", "100만원")}${row("b", "50만원")}${row("c", "10만원")}`);
    expect(barTables(joined)).toBe(joined);
  });

  it("어느 구역에 표가 있는지 안다", () => {
    expect([...sectionsWithTable('<h2 id="a">가</h2><p></p><h2 class="x" id="b">나</h2><table></table>')]).toEqual(["b"]);
  });
});

describe("모든 가이드", () => {
  const bodies = [...koGuides.map((guide) => [guide.slug, guide.content] as const), ...Object.entries(guideSupplements)];

  it("글자도 태그도 그대로다 — 더한 것은 속성 둘과 빈 막대뿐이다", () => {
    let pens = 0;
    let bars = 0;
    for (const [slug, body] of bodies) {
      const html = fitPhoneTables(body, 74);
      const marked = readingMarks(html);
      expect(plain(marked), slug).toBe(plain(html));
      expect(tagsOf(marked), slug).toBe(html);
      pens += marked.match(/data-ms-pen/g)?.length ?? 0;
      bars += marked.match(/data-ms-bars/g)?.length ?? 0;
      // 막대가 든 표는 줄마다 많아야 하나다
      for (const line of marked.match(/<tr\b[\s\S]*?<\/tr>/g) ?? []) expect(line.match(/ms-cell-bar/g)?.length ?? 0, slug).toBeLessThanOrEqual(1);
    }
    expect(pens).toBeGreaterThan(250);
    expect(bars).toBeGreaterThan(120);
  });
});
