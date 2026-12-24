// R5 PAGES RL-37 C1 — 홈·/calc/2026-year 연봉 계산기 결과 광고(ResultAd) 아래 32px 가드
// (2026-10-06 운영자 승인 C1 실측 추가, 2026-11-13 재확인 B7, 광고 아래만 여백). 10월 f1eff3070 의 adBelowGapSalaryResult.test.ts 를
// 그대로 이식했다(R5 규칙 1 의 파일 이름만 다름). 지금 결과 묶음은 motion.div 에 ref·initial={false} 가 붙은 모양이고
// ResultAd 다음 형제는 비교기 가져오기 블록(조건부) 또는 /work-clock 카드다.
//
// 실측(10/6 tapgap, 운영 = origin/main): 결과 화면에서 ResultAd 바로 아래 /work-clock 카드 링크가 24px.
//   결과 묶음 motion.div 가 space-y-4 라 형제 여백 규칙(.space-y-4 > :not([hidden]) ~ :not([hidden]), 특이도 0,3,0)이
//   형제에 준 mt-8 을 16px 로 덮고, 광고 컨테이너 인라인 여백 1.5rem 과 병합돼 24px 가 된다.
// 고친 방법: 부모에 [&>.ad-slot-result+*]:!mt-8 — '결과 광고 바로 다음 형제'에만 32px. 광고 컴포넌트·광고 위는 그대로.
//   다음 형제가 /work-clock 카드(운영)이든 비교기 가져오기 블록(ad-hygiene-1010 #6 뒤 홈)이든 같은 규칙이 걸린다.
// TSX 를 TypeScript 파서로 읽어 '결과 묶음의 직계 자식에 ResultAd 가 있다'를 확인한다(> 선택자가 맞으려면 직계여야 한다).

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const FILE = "src/components/SalaryCalculator.tsx";
const text = readFileSync(resolve(process.cwd(), FILE), "utf8");
const sf = ts.createSourceFile(FILE, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

const VARIANT = "[&>.ad-slot-result+*]:!mt-8";

function attr(el: ts.JsxOpeningLikeElement, name: string): string | undefined {
  for (const p of el.attributes.properties) {
    if (ts.isJsxAttribute(p) && p.name.getText(sf) === name && p.initializer && ts.isStringLiteral(p.initializer)) {
      return p.initializer.text;
    }
  }
  return undefined;
}

function findResultContainer(): ts.JsxElement | undefined {
  let found: ts.JsxElement | undefined;
  const visit = (n: ts.Node) => {
    if (ts.isJsxElement(n) && attr(n.openingElement, "id") === "calculation-result") found = n;
    if (!found) ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

const tagOf = (n: ts.JsxChild) =>
  ts.isJsxSelfClosingElement(n) ? n.tagName.getText(sf) : ts.isJsxElement(n) ? n.openingElement.tagName.getText(sf) : null;

describe("연봉 계산기 결과 광고 아래 32px", () => {
  const box = findResultContainer();

  it("결과 묶음(#calculation-result)이 space-y-4 와 결과 광고 다음 형제 규칙을 함께 가진다", () => {
    expect(box, "#calculation-result").toBeDefined();
    const cls = attr(box!.openingElement, "className") ?? "";
    // 부모가 space-y-4 가 아니게 바뀌면 간격 계산을 다시 할 것
    expect(cls.split(/\s+/)).toContain("space-y-4");
    expect(cls.split(/\s+/)).toContain(VARIANT);
  });

  it("ResultAd 는 파일에 1회, 결과 묶음의 직계 자식이고 뒤에 형제가 있다", () => {
    expect(text.match(/<ResultAd \/>/g)).toHaveLength(1);
    const kids = box!.children.filter((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces));
    const at = kids.findIndex((c) => tagOf(c) === "ResultAd");
    expect(at, "ResultAd 가 결과 묶음의 직계 자식").toBeGreaterThan(-1);
    // 광고 다음 형제가 실제로 있어야 규칙이 걸린다(주석 표현식 {/* */} 은 DOM 이 아니므로 건너뜀)
    const after = kids.slice(at + 1).filter((c) => !(ts.isJsxExpression(c) && !c.expression));
    expect(after.length).toBeGreaterThan(0);
    // 광고 바로 다음은 광고가 아니다(광고끼리 붙이지 않음)
    expect(tagOf(after[0]) ?? "").not.toMatch(/Ad$/);
  });

  it("광고 위(결과 카드·다음 액션)에는 여백 규칙을 더하지 않았다 — 변형은 광고 다음 형제 하나만 겨눈다", () => {
    const cls = attr(box!.openingElement, "className") ?? "";
    expect(cls.match(/\[&>[^\]]*\]/g)).toEqual(["[&>.ad-slot-result+*]"]);
  });
});
