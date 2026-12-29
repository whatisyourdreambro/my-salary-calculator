// 홈 계산기 접근성 이름·상태 회귀 가드 (2026-11-15 감사 components-b04-F01·components-b03-F04, N2-components-06)
//
// - 홈(/)·/calc/2026-year 연봉 계산기: −/+ 단추가 '빼기·더하기 단추'로만 읽히고 부양가족·8세~20세 자녀와
//   연결되지 않았다. 직장인/프리랜서/알바 탭은 어느 쪽이 선택됐는지 알리지 않았다.
// - /?tab=freelancer 프리랜서·아르바이트 전환, 환율 탭 금융 지식 아코디언: 눌림·펼침 상태가 없고 접힌 칸도 읽혔다.
// 속성만 더했다(글자·클래스·요소·간격 그대로) — 화면에 보이는 것과 광고 위치는 바뀌지 않는다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import StepRow from "@/components/pay/StepRow";

const readSrc = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");

// 2026-12-27: −/+ 줄은 StepRow 한 곳에서 그린다(44px 단추). 소스 글자 대신 그려진 HTML 로 같은 것을 지킨다.
describe("홈 연봉 계산기 단추 이름 (components-b04-F01)", () => {
  const src = readSrc("src/components/SalaryCalculator.tsx");
  const row = (value: number) => renderToStaticMarkup(createElement(StepRow, { label: "부양가족 수 (본인 포함)", name: "부양가족 수", value, min: 1, max: 10, onChange: () => {} }));

  it("−/+ 단추가 무엇을 바꾸는지 이름을 갖고 type=button 이며, 손가락으로 누를 만큼(44px) 크다", () => {
    const buttons = row(2).match(/<button[^>]*>/g)!;
    expect(buttons.map((tag) => /aria-label="([^"]+)"/.exec(tag)![1])).toEqual(["부양가족 수 줄이기", "부양가족 수 늘리기"]);
    for (const tag of buttons) expect(tag).toMatch(/type="button".*class="[^"]*\bh-11 w-11\b/);
    expect(src).toContain('<StepRow label="부양가족 수 (본인 포함)" name="부양가족 수"');
    expect(src).toContain('<StepRow label="8세~20세 자녀" name="8세~20세 자녀 수"');
  });

  it("두 단추 묶음이 보이는 제목과 group 으로 이어진다", () => {
    const html = row(2);
    const id = /<div role="group" aria-labelledby="([^"]+)"/.exec(html)![1];
    expect(html).toContain(`<span id="${id}"`);
    expect(html.slice(html.indexOf(`<span id="${id}"`))).toMatch(/^[^>]*>부양가족 수 \(본인 포함\)</);
  });

  it("바뀐 숫자를 알리고(드럼은 숨기고 글로), 끝에 닿은 단추는 눌리지 않으며, 소득 유형·급여 기준은 눌림 상태를 낸다", () => {
    expect(row(2)).toMatch(/<span aria-live="polite"[^>]*><span><span class="sr-only">2<\/span><span aria-hidden="true"/);
    expect(row(1)).toMatch(/aria-label="부양가족 수 줄이기" disabled=""/);
    expect(row(10)).toMatch(/aria-label="부양가족 수 늘리기" disabled=""/);
    expect(src).toMatch(/key=\{type\}\s*type="button"\s*aria-pressed=\{incomeType === type\}/);
    expect(src).toMatch(/role="group" aria-label="급여 기준"[\s\S]*?key=\{basis\}\s*type="button"\s*aria-pressed=\{payBasis === basis\}/);
  });
});

describe("토글·아코디언 상태 (components-b03-F04)", () => {
  it("3.3%/2.2%/4대보험 전환 단추가 눌림 상태를 내고, 읽어 주는 이름이 보이는 글로 시작한다", () => {
    const src = readSrc("src/components/FreelancerCalculator.tsx");
    expect(src).toMatch(/type="button"\s*aria-pressed=\{cut === id\}\s*aria-label=\{say\}\s*onClick=\{\(\) => setCut\(id\)\}/);
    const cuts = [...src.matchAll(/label: "([^"]+)", say: "([^"]+)"/g)];
    expect(cuts).toHaveLength(3);
    for (const [, label, say] of cuts) expect(say.startsWith(label)).toBe(true);
  });

  it("금융 지식 아코디언은 펼침 상태·대상 칸을 알리고 접힌 칸은 inert", () => {
    const src = readSrc("src/components/FinancialKnowledgeArchive.tsx");
    expect(src).toMatch(/type="button"\s*aria-expanded=\{activeIndex === index\}\s*aria-controls=\{`fka-panel-\$\{index\}`\}/);
    expect(src).toMatch(/id=\{`fka-panel-\$\{index\}`\}\s*inert=\{activeIndex !== index\}/);
    expect(src).toMatch(/<svg\s*aria-hidden="true"/);
  });
});
