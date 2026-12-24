import assert from "node:assert/strict";
import test from "node:test";
import { num, withoutDoubleCount } from "../lib/dart-rows.mjs";

const row = (fo_bbm, sexdstn, sm, pay) => ({ fo_bbm, sexdstn, sm, fyer_salary_totamt: pay });

test("부문 줄과 합계 줄에 모두 급여총액이 있으면 합계 줄만 센다", () => {
  // 한양이엔지 2025 사업보고서: 부문 1,256명과 '성별 합계' 1,256명을 함께 적었다
  const rows = [
    row("공사부문", "남", "642", "41,000"), row("공사부문", "여", "82", "4,500"),
    row("제조부문", "남", "252", "15,600"), row("제조부문", "여", "27", "1,200"),
    row("지원부문", "남", "217", "14,500"), row("지원부문", "여", "36", "1,900"),
    row("성별 합계", "남", "1,111", "71,100"), row("성별 합계", "여", "145", "7,600"),
  ];
  const kept = withoutDoubleCount(rows);
  assert.deepEqual(kept.map((r) => r.fo_bbm), ["성별 합계", "성별 합계"]);
  assert.equal(kept.reduce((sum, r) => sum + num(r.sm), 0), 1256);
});

test("합계 줄에만 급여총액이 있거나 합계 줄이 없으면 그대로 둔다", () => {
  const samsung = [row("DX", "남", "38,119", "-"), row("DS", "남", "56,154", "-"), row("성별합계", "남", "94,273", "15,562")];
  assert.equal(withoutDoubleCount(samsung), samsung);
  // 인원이 우연히 반반이어도 이름이 합계가 아니면 부문이다(삼성E&A 화공·비화공)
  const halves = [row("화공", "남", "1,300", "10"), row("비화공", "남", "1,310", "10")];
  assert.equal(withoutDoubleCount(halves), halves);
  // '전사' 줄이 나머지의 합과 다르면 이름 없는 부문일 수 있어 손대지 않는다
  const odd = [row("전사", "남", "100", "10"), row("공장", "남", "400", "10")];
  assert.equal(withoutDoubleCount(odd), odd);
});

test("숫자가 아닌 칸은 null", () => {
  assert.equal(num("1,234"), 1234);
  assert.equal(num("-"), null);
  assert.equal(num(""), null);
});
