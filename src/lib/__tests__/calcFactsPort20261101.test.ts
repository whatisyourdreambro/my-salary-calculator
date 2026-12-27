// 2026-11-01 간단 계산기 사실 정정 포팅 (PKG-15 — STR-02-d · STR-02-f · NEW-v07-content-facts-1)
//
// - BMI 판정: 질병관리청 국가건강정보포털 '비만'(cntnts_sn=6694) — 1단계 비만 25.0~29.9, 2단계 비만 30.0~34.9,
//   3단계 비만(고도 비만) 35.0 이상. 종전에는 30 이상을 모두 '고도비만'으로 표시했다.
// - DSR 해설: 스트레스 금리는 하한 1.5%(2025-10-15 방안 수도권·규제지역 주담대 3%)라 '1~1.5%p 상향'은 낡은 범위다.
//   해설은 광고(GuideMid) 위라 숫자 없는 더 짧은 문구로만 바꾼다(현행 수치는 같은 쪽 FAQ·유의사항에 이미 있음).
// - 아동수당: 아동수당법 제4조 제1항(개정 2026.3.20) + 부칙(법률 제21489호) 제2조 — 2026년 지급 대상은 9세 미만.
//
// 광고 위 문구 원칙: 공식(계산 공식 블록)은 같은 자릿수 숫자 교체만, DSR 해설은 원문보다 짧은 문구만.
// bmi-quick 계산 방식 설명(explanation, GuideMid 위)은 2026-11-02 OF3 C1 에서 '25~29.9 비만, 30 이상 고도비만으로'를
// '25 이상 비만으로'로 줄였다. 같은 숫자 교체(25~34.9·35)는 2026-09-29 1,123폭 스윕에서 442·493·555px 에서 GuideMid 이하
// 광고 3개를 한 줄(28px) 밀어 되돌렸다(941cfad86). 새 문장은 원문에서 글자만 지운 것(단어는 줄거나 빠질 뿐 합쳐지지 않음)이라
// 어느 폭에서도 줄이 늘지 않는다. 비만 단계 구분은 결과 판정과 GuideMid 아래 계산 공식 블록에 있다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { allCalculators } from "@/lib/simpleCalculators";

const calc = (slug: string) => {
  const found = allCalculators.find((c) => c.slug === slug);
  if (!found) throw new Error(`missing calculator: ${slug}`);
  return found;
};

/** [한글 글자 수, 그 밖의 글자 수] — 광고 위 문구는 둘 다 원문보다 늘면 안 된다. */
const glyphCounts = (s: string): [number, number] => {
  const chars = [...s];
  const hangul = chars.filter((c) => /[가-힣]/.test(c)).length;
  return [hangul, chars.length - hangul];
};

describe("STR-02-d bmi-quick 판정 — 질병관리청 비만 단계(1단계 25~29.9, 2단계 30~34.9, 고도 35 이상)", () => {
  const run = (weight: number, height: number) => calc("bmi-quick").compute({ weight, height });
  const verdict = (weight: number, height: number) => run(weight, height).secondary?.[0]?.label ?? "";

  it("BMI 31.8 은 고도비만이 아니라 2단계 비만", () => {
    // 170cm · 91.9kg → 91.9 ÷ 2.89 ≈ 31.8
    expect(verdict(91.9, 170)).toContain("2단계 비만");
    expect(verdict(91.9, 170)).not.toContain("고도");
  });

  it("BMI 27.7 은 1단계 비만, 36.3 은 고도비만", () => {
    // 170cm · 80kg ≈ 27.7, 170cm · 104.9kg ≈ 36.3
    expect(verdict(80, 170)).toContain("1단계 비만");
    expect(verdict(104.9, 170)).toContain("고도비만");
  });

  it("경계값 — 25 · 30 · 35 (키 100cm 이면 BMI = 체중)", () => {
    expect(verdict(24.9, 100)).toContain("과체중");
    expect(verdict(25, 100)).toContain("1단계 비만");
    expect(verdict(29.9, 100)).toContain("1단계 비만");
    expect(verdict(30, 100)).toContain("2단계 비만");
    expect(verdict(34.9, 100)).toContain("2단계 비만");
    expect(verdict(35, 100)).toContain("고도비만");
  });

  it("기본값(70kg · 170cm) 판정은 종전과 같은 과체중", () => {
    expect(verdict(70, 170)).toContain("과체중");
  });

  it("계산 공식 3행 — 35 이상 고도비만, '30 이상 고도비만' 없음", () => {
    const formula = calc("bmi-quick").formula ?? "";
    expect(formula).toContain("23~24.9 과체중 / 25~34.9 비만 / 35 이상 고도비만");
    expect(formula).not.toContain("30 이상 고도비만");
  });

  it("공식 3행 교체는 같은 자릿수 숫자만 바꾼다 (광고 위 고정폭 공식 블록)", () => {
    const before = "25~29.9 비만 / 30 이상 고도비만";
    const after = "25~34.9 비만 / 35 이상 고도비만";
    expect(calc("bmi-quick").formula).toContain(after);
    expect([...after].length).toBe([...before].length);
    expect(after.replace(/\d/g, "0")).toBe(before.replace(/\d/g, "0"));
  });

  it("계산 방식 설명 — '25 이상 비만으로 분류됩니다.', '30 이상 고도비만' 없음 (OF3 C1)", () => {
    const explanation = calc("bmi-quick").explanation ?? "";
    expect(explanation).toContain("23~24.9 과체중, 25 이상 비만으로 분류됩니다.");
    expect(explanation).not.toContain("30 이상 고도비만");
  });

  it("설명 교체는 원문에서 글자만 지운다 — 새 단어마다 원문 단어의 부분열, 순서 그대로 (GuideMid 위 문단)", () => {
    const before = "25~29.9 비만, 30 이상 고도비만으로 분류됩니다.".split(" ");
    const now = "25 이상 비만으로 분류됩니다.";
    expect(calc("bmi-quick").explanation).toContain(now);
    const after = now.split(" ");
    const isSubsequence = (short: string, long: string) => {
      let i = 0;
      for (const c of long) if (c === short[i]) i++;
      return i === short.length;
    };
    let j = 0;
    for (const word of after) {
      while (j < before.length && !isSubsequence(word, before[j])) j++;
      expect(j, word).toBeLessThan(before.length);
      j++;
    }
  });
});

describe("STR-02-d bmi-quick 판정 줄 — 0 대신 소수 첫째 자리 BMI (결과 카드, CalcResultAd 위)", () => {
  const row = (weight: number, height: number) => calc("bmi-quick").compute({ weight, height }).secondary?.[0];

  it("판정 라벨은 '판정: 단계', 값은 BMI 소수 첫째 자리", () => {
    expect(row(91.9, 170)).toEqual({ label: "판정: 2단계 비만", value: 31.8, suffix: "" });
    expect(row(80, 170)).toEqual({ label: "판정: 1단계 비만", value: 27.7, suffix: "" });
    expect(row(104.9, 170)).toEqual({ label: "판정: 고도비만", value: 36.3, suffix: "" });
  });

  it("기본값(70kg · 170cm) 판정 줄은 '판정: 과체중 | 24.2' (종전 '과체중 | 0')", () => {
    expect(row(70, 170)).toEqual({ label: "판정: 과체중", value: 24.2, suffix: "" });
  });
});

describe("STR-02-d /tools/health/bmi BmiCalculator 판정 단계", () => {
  const src = readFileSync(resolve(process.cwd(), "src/components/calculators/health/BmiCalculator.tsx"), "utf8");

  it("25~29.9 1단계 비만, 30~34.9 2단계 비만, 35 이상 고도비만", () => {
    expect(src).toMatch(/bmi < 30\)\s*\{\s*status = "1단계 비만";/);
    expect(src).toMatch(/bmi < 35\)\s*\{\s*status = "2단계 비만";/);
    expect(src).toMatch(/\}\s*else\s*\{\s*status = "고도비만";/);
    expect(src).not.toMatch(/status = "비만";/);
  });
});

describe("STR-02-f dsr-quick 해설 — 낡은 스트레스 금리 범위(1~1.5%p) 삭제", () => {
  it("해설에 '1~1.5%p'가 없고 숫자 없는 문구로 바뀌었다", () => {
    const explanation = calc("dsr-quick").explanation ?? "";
    expect(explanation).not.toContain("1~1.5%p");
    expect(explanation).toContain("스트레스 DSR(금리 상승 가정 가산금리 적용)이 2024년 도입되어");
  });

  it("광고(GuideMid) 위 문구라 원문보다 짧다 — 한글·그 밖의 글자 수 모두 같거나 적음", () => {
    const before = "(미래 금리 상승 가정 1~1.5%p 상향 적용)";
    const after = "(금리 상승 가정 가산금리 적용)";
    expect(calc("dsr-quick").explanation).toContain(after);
    const [hb, ob] = glyphCounts(before);
    const [ha, oa] = glyphCounts(after);
    expect(ha).toBeLessThanOrEqual(hb);
    expect(oa).toBeLessThan(ob);
  });
});

describe("NEW-v07-content-facts-1 baby-yearly-cost FAQ — 아동수당 2026년 만 9세 미만", () => {
  it("아동수당 지급 연령이 만 8세 미만이 아니라 만 9세 미만", () => {
    const answers = (calc("baby-yearly-cost").faqs ?? []).map((f) => f.a).join(" ");
    expect(answers).toContain("아동수당(2026년 만 9세 미만, 2027년 만 10세 미만 매월)");
    expect(answers).not.toContain("만 8세 미만");
  });
});

// STR-02-q (a) — 10/13 사슬(6d0dd4edb) 문자열 포팅. 접힌 FAQ 답변(<details>)이라 기본 화면 광고 위치와 무관하다.
describe("STR-02-q b5d0048b0 severance-pay-quick 접힌 FAQ — 근로자퇴직급여 보장법 제4조·제8조, 소득세법 제129조", () => {
  it("1년 11개월은 받는다 — 재직일수 비례로 약 1.92년치", () => {
    const first = calc("severance-pay-quick").faqs?.[0];
    expect(first?.q).toBe("1년 11개월 일하고 퇴직하면 퇴직금이 없나요?");
    expect(first?.a.startsWith("받습니다.")).toBe(true);
    expect(first?.a).toContain("근로자퇴직급여 보장법 제4조·제8조");
    expect(first?.a).toContain("약 1.92년치");
  });

  it("IRP 연금 수령 감면은 수령 연차에 따라 30~50% (원천징수세율의 70·60·50%)", () => {
    const answers = (calc("severance-pay-quick").faqs ?? []).map((f) => f.a).join(" ");
    expect(answers).toContain("30~50% 감면");
    expect(answers).not.toContain("추가 30% 감면");
    expect(answers).not.toContain("30% 절세 효과");
  });
});

// STR-02-q (b) a77e9b284 포팅 — 주택용 저압(기타계절) 요금: 법제처 찾기쉬운 생활법령(2026-10-15 기준)
// 기본요금 910 / 1,600 / 7,300원, 전력량요금 120.0 / 214.6 / 307.3원/kWh, 전력산업기반기금 2.7%(전기사업법 시행령 제36조 1천분의 27).
describe("STR-02-q electricity-bill — 구간별 기본요금, 214.6·307.3원, 부가세 10% + 기금 2.7% = × 1.127", () => {
  const run = (kwh: number) => calc("electricity-bill").compute({ kwh }).primary.value;

  it("기본값 300kWh 는 53,037원 (종전 53,634원과 자릿수 같음)", () => {
    expect(run(300)).toBe(53037);
    expect(String(run(300)).length).toBe(String(53634).length);
  });

  it("구간 경계 — 200kWh 이하 910원, 201~400kWh 1,600원, 400kWh 초과 7,300원", () => {
    expect(run(150)).toBe(Math.round((150 * 120 + 910) * 1.127));
    expect(run(200)).toBe(Math.round((200 * 120 + 910) * 1.127));
    expect(run(201)).toBe(Math.round((24000 + 214.6 + 1600) * 1.127));
    expect(run(400)).toBe(Math.round((24000 + 42920 + 1600) * 1.127));
    expect(run(500)).toBe(Math.round((24000 + 42920 + 100 * 307.3 + 7300) * 1.127));
  });

  it("계산 공식이 새 계산과 같은 구조(1.127, 기본료 포함 곱셈)를 쓴다", () => {
    const formula = calc("electricity-bill").formula ?? "";
    expect(formula).toContain("예상 전기료 = (전력량요금+기본료) × 1.127(세금·기금)");
    expect(formula).not.toContain("1.137");
  });

  it("공식은 광고(InArticle) 위 고정폭 블록이라 줄마다 원문보다 길지 않다 — 한글·그 밖의 글자 수 모두 같거나 적음", () => {
    const before = "기본 요금 = 구간별 누진 단가 적용\n  200kWh 이하: 사용량 × 약 120원\n  200~400kWh: 200×120 + 초과분 × 약 215원\n  400kWh 초과: 200×120 + 200×215 + 초과분 × 약 308원\n예상 전기료 = 기본 요금 × 1.137(부가세·기금) + 기본료".split("\n");
    const after = (calc("electricity-bill").formula ?? "").split("\n");
    expect(after).toHaveLength(before.length);
    after.forEach((line, i) => {
      const [ha, oa] = glyphCounts(line);
      const [hb, ob] = glyphCounts(before[i]);
      expect(ha, `line ${i + 1} hangul`).toBeLessThanOrEqual(hb);
      expect(oa, `line ${i + 1} other`).toBeLessThanOrEqual(ob);
    });
  });

  it("접힌 FAQ 에 요금표 값과 1.127 근거를 적는다", () => {
    const answers = (calc("electricity-bill").faqs ?? []).map((f) => f.a).join(" ");
    expect(answers).toContain("200kWh 이하 120.0원, 201~400kWh 214.6원, 400kWh 초과 307.3원");
    expect(answers).toContain("910원·1,600원·7,300원");
    expect(answers).toContain("전력산업기반기금 2.7%(전기사업법 시행령 제36조)를 합친 1.127");
  });
});

// STR-02-q (a) 결과 카드 안내(CalcResultAd 바로 위) — 6d0dd4edb 문자열 그대로. 원문과 글자 수가 같고 폭이 비슷한 교체라
// '원문보다 짧은 문구'가 아니다 → 통합 단계의 실측 광고 위치 스윕을 통과해야 내보낸다(이 단언은 그 문구를 고정할 뿐).
describe("STR-02-q b5d0048b0·39cb16538 결과 안내 — 정규직 요건 삭제, 50세 이상·장애인 1년부터 +30일", () => {
  // 2026-12-27: 결과 아래 안내 줄 자리에 '세금 떼고 받는 돈'이 들어갔다 — 요건은 유의사항과 검색 설명이 말한다
  it("퇴직금 계산기의 요건: 정규직이 아니라 1년·주 15시간 (근로자퇴직급여 보장법 제4조)", () => {
    const severance = calc("severance-pay-quick");
    expect(severance.compute({ monthly: 3500000, years: 5 }).note).toBeUndefined();
    const texts = [...(severance.caveats ?? []), severance.seo?.description ?? ""].join(" ");
    expect(texts).toContain("계속근로기간 1년 미만 근로자와 4주 평균 주 15시간 미만 근로자는 퇴직금 지급 대상이 아닙니다.");
    expect(texts).toContain("1년 이상, 주 15시간 이상 일했다면 받을 수 있습니다.");
    expect(texts).not.toContain("정규직");
  });

  it("실업급여 안내: 1년 미만은 50세 이상·장애인도 120일이라 '각 구간 +30일'이 아니라 1년부터 +30일 (고용보험법 별표 1)", () => {
    const note = calc("unemployment-benefit").compute({ avgMonthly: 3000000, workMonths: 24 }).note ?? "";
    expect(note).toContain("50세 이상·장애인은 1년부터 +30일(최대 270일).");
    expect(note).not.toContain("각 구간");
  });

  it("안내가 원문과 글자 수가 같다 (늘지 않음)", () => {
    const unemploymentNote = calc("unemployment-benefit").compute({ avgMonthly: 3000000, workMonths: 24 }).note;
    const pairs: Array<[string, string, string | undefined]> = [
      ["50세 이상·장애인은 각 구간 +30일(최대 270일).", "50세 이상·장애인은 1년부터 +30일(최대 270일).", unemploymentNote],
    ];
    for (const [before, after, shown] of pairs) {
      expect(shown).toContain(after); // 견주는 글이 화면의 글이어야 한다
      expect([...after].length).toBe([...before].length);
      expect(glyphCounts(after)[0]).toBeLessThanOrEqual(glyphCounts(before)[0]);
    }
  });
});

describe("STR-02-q 84e313f6e loan-affordability 접힌 FAQ2 — 신용대출 연소득 이내(2025-06-28), 규제지역 LTV 40%(2025-10-15)", () => {
  it("연소득 100~200% 한도와 LTV 70% 단일값이 없다", () => {
    const answer = calc("loan-affordability").faqs?.[1]?.a ?? "";
    expect(answer).toContain("2025년 6월 28일부터 전 금융권에서 차주별 연소득 이내");
    expect(answer).toContain("LTV(비규제지역 70%, 규제지역 무주택 일반 40%)");
    expect(answer).not.toContain("100~200%");
    expect(answer).not.toContain("주택가치 대비 70%");
  });
});
