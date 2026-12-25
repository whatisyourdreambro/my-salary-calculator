// 용어(/glossary)·질문(/qna) 한 쪽이 다루는 주제 — 마지막 광고 아래 '2026년과 2027년, 달라지는 숫자' 표에서 그 쪽과 상관있는 줄만 고르는 데 쓴다.
// 2026-12-25 까지는 117쪽 모두에 같은 표 아홉 줄이 붙어 쪽마다 글의 셋 중 하나가 같았다. ★ 서버 전용 규칙이라 클라이언트에서 import 하지 않는다.

export type KeyFigureTopic = "minimumWage" | "pension" | "health" | "unemployment" | "freelance" | "rent";

const RULES: readonly (readonly [topic: KeyFigureTopic, pattern: RegExp])[] = [
  ["minimumWage", /최저임금|최저시급|주휴수당|통상임금/],
  ["pension", /국민연금|4대\s?보험/],
  ["health", /건강보험|장기요양|4대\s?보험/],
  ["unemployment", /실업급여|구직급여/],
  ["freelance", /프리랜서|3\.3\s?%/],
  ["rent", /월세\s?(세액)?공제|월세도|월세 세액/],
];

/** 글에서 다룬 주제 — RULES 순서. 없으면 빈 배열(표를 그리지 않는다) */
export function keyFigureTopics(...texts: readonly (string | undefined)[]): KeyFigureTopic[] {
  const text = texts.filter(Boolean).join("\n");
  return RULES.filter(([, pattern]) => pattern.test(text)).map(([topic]) => topic);
}
