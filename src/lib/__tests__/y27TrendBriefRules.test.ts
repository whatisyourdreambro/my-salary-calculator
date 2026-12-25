// 트렌드 브리프 규칙 — 2026-12-25 점검에서 고친 잘못 잡음·놓침과 새해에도 맞는 표 이름을 고정한다.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { IMPACT_KINDS, PROVISIONAL_SENTENCES } from "@/lib/trendBriefs/impacts";
import { TOPIC_DENYLIST, fixtureCase, numericTokens, runRules, type BriefFixture } from "@/lib/trendBriefs/rules";

const topics = (s: string) => TOPIC_DENYLIST.filter((t) => t.re.test(s)).map((t) => t.id);

describe("숫자 출처 검사 — 금액·인원을 연도나 조항으로 지우지 않는다", () => {
  it("쉼표 없는 2000만원·2000명은 숫자로 남는다", () => {
    expect(numericTokens("연봉 2000만원 근로자")).toEqual(["2000만원"]);
    expect(numericTokens("정원 2000명 증원")).toEqual(["2000명"]);
    expect(numericTokens("연봉 2000 만원")).toEqual(["2000만원"]);
  });
  it("조 단위 금액은 숫자로 남는다", () => {
    expect(numericTokens("예산 30조 원 투입")).toEqual(["30조원"]);
    expect(numericTokens("영업이익 1.5조 원")).toEqual(["1.5조원"]);
    expect(numericTokens("8조 5천억원")).toContain("8조");
  });
  it("연도·조항 번호는 그대로 빠진다", () => {
    for (const s of ["2026 원천징수 안내", "2026 개정안", "2027.", "소득세법 50조 1항", "제50조", "50조의2 (신설)", "소득세법 50조 원천징수", "2026세법 개정", "2027개정안", "2027건강보험료"]) expect(numericTokens(s), s).toEqual([]);
  });
});

describe("금지 주제 — 다른 말 속의 두 글자는 잡지 않는다", () => {
  it("급여·세금 글에 흔한 표현은 통과", () => {
    for (const s of ["사업주가 절반을 냅니다", "2주가 지나면 지급합니다", "부담이 커지진 않습니다", "참여당사자", "우대선정 기준"]) expect(topics(s), s).toEqual([]);
  });
  it("금지 주제는 여전히 잡는다", () => {
    expect(topics("주가 급등")).toEqual(["stocks-crypto-funds"]);
    expect(topics("오늘 주가 전망")).toEqual(["stocks-crypto-funds"]);
    for (const s of ["대선 공약", "조기 대선", "조기대선", "차기대선", "총선 결과", "여당과 야당", "집권여당"]) expect(topics(s), s).toEqual(["politics"]);
    for (const s of ["지진 피해", "대지진 이후", "포항지진 피해구제"]) expect(topics(s), s).toEqual(["accident-crime-disaster"]);
  });
});

describe("영향 표 이름 — 새해가 지나도 맞는 말", () => {
  it("열 이름·계산 종류 이름·고지 문장에 '현행'(봉급·요율)·'확정'·'정부안' 이 없다", () => {
    for (const k of Object.values(IMPACT_KINDS)) {
      for (const s of [k.label, ...k.columns]) expect(s, `${k.id}: ${s}`).not.toMatch(/현행|확정|정부안|예산안/);
    }
    expect(PROVISIONAL_SENTENCES.RAISE_2027_BUDGET).toContain("2027년 예산의 보수 인상률");
    expect(PROVISIONAL_SENTENCES.RAISE_2027_BUDGET).not.toMatch(/현행|확정|정부안|예산안/);
  });
});

describe("정부안 단계의 '확정' 검사 — 제도 이름은 확정 표현이 아니다", () => {
  const read = (p: string) => readFileSync(`src/lib/__tests__/fixtures/${p}`, "utf8");
  const fx = JSON.parse(read("trendBriefDrafts.json")) as BriefFixture;
  const check = (caveat: string) => {
    const { draft, ctx } = fixtureCase(
      fx,
      read("trendBriefSourceSnapshot.txt"),
      (s) => createHash("sha256").update(s, "utf8").digest("hex"),
      { existingGuides: [], existingSlugs: [], redirectSlugs: [], routeExists: () => true, taxPatterns: [] },
      { rule: "unannounced-facts", draftPatch: { "effective.caveats[2]": caveat } }
    );
    return runRules(draft, ctx).find((r) => r.id === "unannounced-facts")!;
  };
  it("확정기여형·확정급여형·확정신고는 통과하고, 인상이 확정됐다는 말은 막는다", () => {
    expect(check("확정기여형(DC)·확정급여형(DB) 퇴직연금과 5월 확정신고는 이 방안과 무관합니다.").ok).toBe(true);
    expect(check("요율 인상이 확정됐습니다.").ok).toBe(false);
    expect(check("직급별 확정 급여표가 나왔습니다.").ok).toBe(false);
  });
});
