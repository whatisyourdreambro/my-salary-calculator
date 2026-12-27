// src/lib/searchHangul.ts
//
// 한글을 치는 도중에도 찾는다 — 순수 함수 (2026-12-27, 머리글 검색).
// 자판은 "삼성"을 ㅅ → 사 → 삼 → 삼ㅅ → 삼서 → 삼성 차례로 보낸다. 종전 검색은 글자가 다 맞아야 찾아서, 첫 글자를 누르는 순간과
// 그 사이사이에 "검색 결과가 없습니다"가 비쳤다. 글자를 자판에서 치는 낱자로 풀면 치는 도중의 글이 언제나 다 친 글의 앞부분이 된다.
//
//   keystrokes("삼서")  "ㅅㅏㅁㅅㅓ"   keystrokes("삼성전자") 의 앞부분이다
//   keystrokes("현댖")  "ㅎㅕㄴㄷㅐㅈ"  "현대자동차"의 앞부분이다(받침은 다음 글자의 첫소리일 수 있다)
//   initials("삼성전자") "ㅅㅅㅈㅈ"     첫소리만 쳐도 찾는다
//   fromQwerty("tkatjd") "삼성"        한/영 자판을 바꾸지 않고 친 글
//   distance("삼셩전자", "삼성전자") 1   한 낱자가 다르다(잘못 친 글)

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
/** 받침 — 첫 칸은 받침 없음 */
const JONG = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
/** 두 번 눌러 만드는 낱자 */
const PAIRS: Readonly<Record<string, string>> = {
  ㄳ: "ㄱㅅ", ㄵ: "ㄴㅈ", ㄶ: "ㄴㅎ", ㄺ: "ㄹㄱ", ㄻ: "ㄹㅁ", ㄼ: "ㄹㅂ", ㄽ: "ㄹㅅ", ㄾ: "ㄹㅌ", ㄿ: "ㄹㅍ", ㅀ: "ㄹㅎ", ㅄ: "ㅂㅅ",
  ㅘ: "ㅗㅏ", ㅙ: "ㅗㅐ", ㅚ: "ㅗㅣ", ㅝ: "ㅜㅓ", ㅞ: "ㅜㅔ", ㅟ: "ㅜㅣ", ㅢ: "ㅡㅣ",
};
const PAIR_OF = new Map(Object.entries(PAIRS).map(([one, two]) => [two, one]));
const FIRST = 0xac00;
const LAST = 0xd7a3;

const split = (jamo: string) => PAIRS[jamo] ?? jamo;

/** 글자 하나를 치는 낱자로 */
function strokes(char: string): string {
  const code = char.charCodeAt(0);
  if (code < FIRST || code > LAST) return split(char);
  const at = code - FIRST;
  const jong = at % 28;
  return CHO[Math.floor(at / 588)] + split(JUNG[Math.floor((at % 588) / 28)]) + (jong ? split(JONG[jong]) : "");
}

/** 글을 자판에서 치는 낱자로 푼다. 한글이 아닌 글자는 그대로 둔다 */
export const keystrokes = (text: string): string => Array.from(text, strokes).join("");

/** 첫소리만 — 한글이 아닌 글자는 그대로 둔다 */
export const initials = (text: string): string =>
  Array.from(text, (char) => {
    const code = char.charCodeAt(0);
    return code < FIRST || code > LAST ? char : CHO[Math.floor((code - FIRST) / 588)];
  }).join("");

/** 닿소리만 친 글("ㅅㅅㅈㅈ", "ㅄ")이면 낱낱이 푼 것, 아니면 빈 글 */
export const typedInitials = (query: string): string => (/^[ㄱ-ㅎ]+$/.test(query) ? keystrokes(query) : "");

/** 한글이 하나라도 있다 — 없으면 낱자로 풀어 볼 것이 없다 */
export const hasHangul = (text: string): boolean => /[ㄱ-ㅣ가-힣]/.test(text);

/**
 * 찾은 자리를 원래 글의 글자 자리로 — [첫 글자, 끝 글자 다음). 낱자로 푼 글(또는 첫소리)에서 찾은 곳을 화면에 칠할 때 쓴다.
 * 끝이 글자 가운데에서 끊기면("사" 로 찾은 "삼성") 그 글자까지 칠한다.
 */
export function hangulSpan(text: string, query: string): [number, number] | null {
  const starts = typedInitials(query);
  const goal = starts || keystrokes(query);
  if (!goal) return null;
  const unit = starts ? initials : strokes;
  const at: number[] = [];
  let flat = "";
  for (let i = 0; i < text.length; i++) {
    if (/\s/.test(text[i])) continue;
    for (const piece of unit(text[i].toLowerCase())) {
      flat += piece;
      at.push(i);
    }
  }
  // 글자의 첫 낱자에서 시작하는 곳만 — "아"가 "간"의 가운데(ㅏㄴ)에 걸리지 않게
  for (let from = flat.indexOf(goal); from >= 0; from = flat.indexOf(goal, from + 1)) {
    if (!from || at[from] !== at[from - 1]) return [at[from], at[from + goal.length - 1] + 1];
  }
  return null;
}

/** 두벌식 자판의 영문 자리 */
const KEYS: Readonly<Record<string, string>> = {
  r: "ㄱ", R: "ㄲ", s: "ㄴ", e: "ㄷ", E: "ㄸ", f: "ㄹ", a: "ㅁ", q: "ㅂ", Q: "ㅃ", t: "ㅅ", T: "ㅆ", d: "ㅇ", w: "ㅈ", W: "ㅉ", c: "ㅊ", z: "ㅋ", x: "ㅌ", v: "ㅍ", g: "ㅎ",
  k: "ㅏ", o: "ㅐ", i: "ㅑ", O: "ㅒ", j: "ㅓ", p: "ㅔ", u: "ㅕ", P: "ㅖ", h: "ㅗ", y: "ㅛ", n: "ㅜ", b: "ㅠ", m: "ㅡ", l: "ㅣ",
};
const C = "[ㄱ-ㅎ]";
const V = "[ㅏ-ㅣ]";
/** 첫소리 + 가운뎃소리(둘까지) + 받침(둘까지, 뒤에 모음이 오지 않는 것만) */
const SYLLABLE = new RegExp(`(${C})(${V})(${V}?)((?:${C}(?!${V})){0,2})`, "g");

/** 영문 자판으로 친 한글("tkatjd" → "삼성"). 한글로 다 풀리지 않으면 null */
export function fromQwerty(query: string): string | null {
  if (!/^[a-zA-Z\s]{2,}$/.test(query)) return null;
  const jamo = Array.from(query, (key) => KEYS[key] ?? KEYS[key.toLowerCase()] ?? key).join("");
  const text = jamo.replace(SYLLABLE, (all, cho: string, v1: string, v2: string, tail: string) => {
    const vowel = v2 ? PAIR_OF.get(v1 + v2) : v1;
    const jong = tail.length > 1 ? PAIR_OF.get(tail) : tail;
    const jongAt = jong ? JONG.indexOf(jong) : 0;
    if (!vowel || jong === undefined || jongAt < 0 || !CHO.includes(cho)) return all;
    return String.fromCharCode(FIRST + CHO.indexOf(cho) * 588 + JUNG.indexOf(vowel) * 28 + jongAt);
  });
  return /^[가-힣\s]+$/.test(text) ? text : null;
}

/** 두 글이 몇 낱자나 다른가. limit 을 넘으면 거기서 그만둔다(넘었다는 뜻으로 limit + 1) */
export function distance(a: string, b: string, limit = 3): number {
  const [x, y] = [keystrokes(a), keystrokes(b)];
  if (Math.abs(x.length - y.length) > limit) return limit + 1;
  let row = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const next = [i];
    for (let j = 1; j <= y.length; j++) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)));
    if (Math.min(...next) > limit) return limit + 1;
    row = next;
  }
  return Math.min(row[y.length], limit + 1);
}
