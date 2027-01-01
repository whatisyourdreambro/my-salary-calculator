// src/lib/searchMatch.ts
//
// 헤더 검색의 말 맞추기 — 순수 함수(데이터 import 없음).
//
// 2026-12-25: 종전 검색은 친 글 전체가 제목에 그대로 있을 때만 찾아 "삼성전자 연봉"·"퇴직금계산기"·"최저임금 2027"·"5000만원"이
// 모두 0건이었다(자연스러운 말 38개 중 27개). 이제 띄어쓰기를 무시하고, 낱말마다 나눠 찾고, 금액은 연봉·월급 쪽으로 잇는다.

import { normalizeSearch } from "@/lib/normalizeSearch";

export { normalizeSearch };

/** 회사·직업·지역·업계 쪽이 모두 답하는 말 — 이름과 함께 치면 그 이름의 쪽으로 간다 */
const PAY_WORDS = [
  "실수령액", "실수령", "연봉정보", "평균연봉", "직급별", "연봉", "초봉", "월급", "급여", "신입", "경력", "평균", "직급", "대졸",
  "고졸", "순위", "복지", "정보", "세후", "세전", "얼마", "사원", "대리", "과장", "차장", "부장", "임원", "연차",
];
/** 성과급을 묻는 말 — 회사 쪽보다 성과급 계산기가 먼저다 */
const BONUS_WORDS = ["성과급", "보너스", "인센티브", "상여금", "상여", "opi", "tai", "ps", "pi", "rsu"];
/** 붙여 쓴 말을 끊는 자리이자, 혼자서는 뜻이 없는 말 */
const GENERIC_WORDS = [
  ...PAY_WORDS, "계산기", "계산", "조건", "신청", "방법", "기준", "한도", "봉급표", "호봉표", "봉급", "전망", "일정", "가이드", "정리",
  "비교", "표", "2024", "2025", "2026", "2027", "2028", "올해",
];
/** 같은 뜻으로 치는 말 */
const SAME_MEANING: Readonly<Record<string, readonly string[]>> = {
  월급: ["봉급"],
  급여: ["월급", "봉급"],
  봉급: ["월급"],
  봉급표: ["호봉표"],
  호봉표: ["봉급표"],
  계산기: ["계산"],
  세금: ["소득세", "세액"],
  보너스: ["성과급"],
  인센티브: ["성과급"],
  상여금: ["성과급"],
  실수령: ["세후"],
  세후: ["실수령"],
};

const PAY = new Set(PAY_WORDS);
const BONUS = new Set(BONUS_WORDS);
const GENERIC = new Set(GENERIC_WORDS);
const SPLIT_WORDS = [...new Set([...GENERIC_WORDS, ...BONUS_WORDS.filter((w) => w.length > 2), "세금", "공제", "이자"])]
  .filter((w) => !/^\d/.test(w) && w !== "표")
  .sort((a, b) => b.length - a.length);

/** 친 글을 낱말로 — 띄어 쓴 자리와, 붙여 쓴 흔한 끝말("삼성전자연봉" → 삼성전자·연봉)에서 끊는다 */
export function searchTokens(query: string): string[] {
  const out: string[] = [];
  for (const word of query.split(/\s+/).map(normalizeSearch).filter(Boolean)) {
    const tail: string[] = [];
    let rest = word;
    for (;;) {
      const end = SPLIT_WORDS.find((w) => rest.length > w.length + 1 && rest.endsWith(w));
      if (!end) break;
      tail.unshift(end);
      rest = rest.slice(0, -end.length);
    }
    out.push(rest, ...tail);
  }
  return [...new Set(out)];
}

/** 낱말 가운데 이름만 — "현대자동사 연봉" → "현대자동사". 이름이 없으면 친 글 전체 */
export const searchName = (query: string): string =>
  searchTokens(query).filter((t) => !PAY.has(t) && !BONUS.has(t)).join("") || normalizeSearch(query);

export interface SearchDoc {
  /** normalizeSearch 를 거친 제목·설명 */
  title: string;
  description: string;
  /** 숨은 이름(별칭·영문명), normalizeSearch 를 거침 */
  words: readonly string[];
  /** 이름 + 연봉·초봉·월급… 을 답하는 쪽(회사·직업·지역·업계)의 이름 */
  name?: string;
}

const hits = (token: string, text: string): boolean =>
  text.includes(token) || (SAME_MEANING[token]?.some((w) => text.includes(w)) ?? false);
const inWords = (token: string, words: readonly string[]): boolean =>
  words.some((w) => w === token || (token.length >= 2 && w.includes(token)));

/** 0 = 안 맞음. 숫자가 클수록 먼저 보인다. */
export function scoreSearch(doc: SearchDoc, whole: string, tokens: readonly string[]): number {
  if (doc.title.startsWith(whole)) return 100;
  if (doc.words.includes(whole)) return doc.name ? 90 : 85;
  if (doc.title.includes(whole)) return 60;
  if (doc.name && tokens.length > 1) {
    const rest = tokens.filter((t) => !PAY.has(t) && !BONUS.has(t));
    const asked = tokens.length > rest.length;
    const joined = rest.join("");
    if (asked && joined) {
      const exact = doc.name === joined || doc.words.includes(joined);
      const near = doc.name.startsWith(joined) || rest.every((t) => t.length > 1 && (doc.name!.includes(t) || inWords(t, doc.words)));
      // 성과급은 계산기가, 순위는 순위표가 먼저 — 이 말이 섞이면 이름 쪽을 그 뒤로 둔다
      const elsewhere = tokens.some((t) => BONUS.has(t) || t === "순위");
      // 제 이름이 다른 이름보다 먼저다 — "순경 실수령액"은 '순경'을 다른 이름으로 가진 경찰관 쪽이 아니라 순경 쪽
      if (exact) return elsewhere ? 57 : doc.name === joined ? 96 : 95;
      if (near) return elsewhere ? 30 : 50;
    }
  }
  if (tokens.length > 1) {
    if (tokens.every((t) => hits(t, doc.title))) return 58;
    if (tokens.every((t) => hits(t, doc.title) || inWords(t, doc.words))) return 59;
    if (tokens.every((t) => hits(t, doc.title) || inWords(t, doc.words) || hits(t, doc.description))) return 35;
  }
  if (doc.description.includes(whole) || inWords(whole, doc.words)) return 20;
  return 0;
}

/** 다 맞는 것이 모자랄 때만 쓰는 느슨한 점수 — 뜻이 있는 낱말이 제목이나 이름에 하나라도 있으면 */
export function scoreLoose(doc: SearchDoc, tokens: readonly string[]): number {
  const core = tokens.filter((t) => t.length >= 2 && !GENERIC.has(t));
  const found = core.filter((t) => hits(t, doc.title) || inWords(t, doc.words)).length;
  if (!found) return 0;
  const extra = tokens.filter((t) => !core.includes(t) && (hits(t, doc.title) || hits(t, doc.description))).length;
  return Math.min(19, found * 4 + extra);
}

/**
 * 목록에서 걸러내기(회사 목록·가이드·용어·Q&A·계산기 목록) — 띄어쓰기를 가리지 않고, 낱말이 모두 있으면 참.
 * payList 는 목록 전체가 연봉을 답하는 곳(회사 목록) — "삼성전자 연봉"에서 연봉은 따지지 않는다. 빈 검색어는 모두 참.
 */
export function matchesSearch(query: string, texts: readonly (string | undefined)[], payList = false): boolean {
  const whole = normalizeSearch(query);
  if (!whole) return true;
  const docs = texts.filter((t): t is string => Boolean(t)).map(normalizeSearch);
  if (docs.some((d) => d.includes(whole))) return true;
  const tokens = searchTokens(query);
  const names = payList ? tokens.filter((t) => !PAY.has(t) && !BONUS.has(t)) : [];
  return (names.length ? names : tokens).every((t) => docs.some((d) => hits(t, d)));
}

export interface SearchAmount {
  kind: "annual" | "monthly";
  /** 만원 */
  manwon: number;
}

/**
 * "연봉 5000"·"5천만원"·"1억 2천"·"월급 300만원 실수령액" → 금액. 금액 말고 다른 뜻("3천만원 적금", "2027 최저임금")이 섞이면 null.
 * 숫자만 치면("5000", "300") 만원으로 읽는다. 단위 없이 쓴 2020~2035 는 연도로 본다.
 */
export function parseSearchAmount(query: string): SearchAmount | null {
  const text = query.toLowerCase().replace(/[\s,]/g, "");
  const match = /(?:(\d+(?:\.\d+)?)억)?(?:(\d+(?:\.\d+)?)천)?(?:(\d+)백)?(\d+(?:\.\d+)?)?(만)?(원)?/;
  const start = text.search(/\d/);
  if (start < 0) return null;
  const m = match.exec(text.slice(start))!;
  const [all, eok, cheon, baek, plain, man, won] = m;
  if (!all) return null;
  const around = text.slice(0, start) + text.slice(start + all.length);
  let left = around;
  for (const w of [...PAY_WORDS, "이면", "월", "연"]) left = left.split(w).join("");
  if (left) return null;
  let manwon = (eok ? Number(eok) * 10_000 : 0) + (cheon ? Number(cheon) * 1_000 : 0) + (baek ? Number(baek) * 100 : 0);
  if (plain) manwon += won && !man && Number(plain) >= 100_000 ? Number(plain) / 10_000 : Number(plain);
  if (!(manwon > 0)) return null;
  // 숫자만 친 검색("5000", "300", "50000000") — 만원으로 읽히면 연봉·월급, 원으로 읽히면 만원으로 바꾼다. 2020~2035 는 연도다
  if (/^\d+$/.test(text)) {
    const typed = Number(text) >= 1_500_000 ? Number(text) / 10_000 : Number(text);
    if (typed < 150 || typed > 20_250 || (typed >= 2020 && typed <= 2035)) return null;
    return { kind: typed < 1_000 ? "monthly" : "annual", manwon: typed };
  }
  const unit = Boolean(eok || cheon || baek || man || won);
  if (!unit && manwon >= 2020 && manwon <= 2035) return null;
  const monthly = /월급|월\d|^월/.test(text);
  if (!unit && !monthly && !/연봉|실수령|세후/.test(text)) return null;
  return { kind: monthly || (!/연봉/.test(text) && manwon < 1_000) ? "monthly" : "annual", manwon };
}
