// src/lib/searchEngine.ts
//
// 머리글 검색의 찾기 — 자료를 품지 않는다(2026-12-27 searchIndex.ts 에서 나눔). 자료는 두 곳이 넣는다.
//   searchIndex.ts  계산기·가이드·회사 자료 전체에서 목록을 만든다(시험·생성 스크립트 전용, 약 2MB)
//   searchLight.ts  그 목록만 담은 searchIndex.generated.json(약 80KB)으로 찾는다 — 방문자가 받는 것은 이쪽이다
import { nearestStaticMonthlyAmount } from "@/lib/monthlyStaticParams";
import { distance, fromQwerty, hasHangul, initials, keystrokes, typedInitials } from "@/lib/searchHangul";
import { normalizeSearch, parseSearchAmount, scoreLoose, scoreSearch, searchName, searchTokens, type SearchDoc } from "@/lib/searchMatch";

export type SearchCategory = "계산기" | "가이드" | "용어" | "Q&A" | "회사" | "시즌" | "도구" | "연봉";

export interface SearchEntry {
  title: string;
  href: string;
  category: SearchCategory;
  description?: string;
  /** 검색 매칭 우선순위 (1이 가장 높음) */
  priority?: number;
  /** 숨은 검색어("|" 로 구분) — 화면(드롭다운)에는 그리지 않고 매칭에만 쓴다. 회사 별칭·통칭(삼전·하닉·현차 등)과 영문 이름 */
  keywords?: string;
  /** 이름에 '연봉·초봉·월급'을 붙여 찾는 쪽(회사·직업·지역·업계)의 이름 — "간호사 월급" 이 간호사 쪽으로 가게 한다 */
  name?: string;
  /** 결과 줄 오른쪽에 바로 보여 주는 답 — "신입 5,500만원". 그 쪽에 적힌 금액과 같다 */
  pay?: string;
  /** 사람들이 많이 여는 차례(1이 가장 앞) — 한두 글자만 쳤을 때 무엇을 먼저 보일지 */
  popular?: number;
}

/** 금액을 친 검색의 답 — 그 연봉·월급의 세후 월급 */
export interface SearchAmountAnswer {
  kind: "annual" | "monthly";
  /** 친 금액(만원) */
  manwon: number;
  /** 가장 가까운 금액 쪽 */
  entry: SearchEntry;
}

interface Doc extends SearchDoc {
  entry: SearchEntry;
  /** 소문자 그대로의 제목·설명·숨은 말 — 영문 2~3자가 낱말 첫머리에 있는지 볼 때 */
  plain: string;
  /** 제목의 낱말을 낱자로 푼 것 — 숨은 말보다 눈에 보이는 제목이 먼저다("오퍼" → 이직 오퍼 실수령 비교) */
  titleWords: string;
  /** 제목·이름·숨은 말을 낱자로 푼 것과 첫소리만 뽑은 것. 낱말마다 "|" 로 나눈 것이 하나씩 더 있다 */
  flat: string[];
  flatWords: string;
  first: string[];
  firstWords: string;
}

/** 주소의 %EA%B0%80 을 글자로. 깨진 주소는 그대로 둔다 */
const decode = (path: string) => {
  try { return decodeURIComponent(path); } catch { return path; }
};
const words = (text: string) => text.toLowerCase().split(/[\s·,()/&—–-]+/).filter(Boolean);

/** 공공기관 쪽의 주소는 영문 머리글자다(koti → KOTI) — 자료에 두 번 싣지 않고 주소에서 읽는다(2027-01-02) */
const INITIALS_IN_PATH = /^\/public-institutions\/([a-z]{2,7})$/;

function prepare(entry: SearchEntry): Doc {
  const hidden = (entry.keywords ?? "").split("|").concat(INITIALS_IN_PATH.exec(entry.href)?.[1] ?? "").filter(Boolean);
  const names = [entry.title, ...(entry.name ? [entry.name] : []), ...hidden];
  const compact = names.map(normalizeSearch);
  const apart = `|${names.flatMap(words).join("|")}`;
  return {
    entry,
    plain: [entry.title, entry.description, hidden.join("|")].join("|").toLowerCase(),
    titleWords: keystrokes(`|${words(entry.title).join("|")}`),
    title: compact[0],
    description: normalizeSearch(entry.description ?? ""),
    words: hidden.map(normalizeSearch),
    ...(entry.name ? { name: normalizeSearch(entry.name) } : {}),
    flat: compact.map(keystrokes),
    flatWords: keystrokes(apart),
    first: compact.map(initials),
    firstWords: initials(apart),
  };
}

/** 덜 친 한글·첫소리로 맞춘 점수 — 다 친 글로 맞은 것(100·95·90…)보다는 언제나 뒤다 */
function scoreTyping(doc: Doc, whole: string): number {
  const starts = typedInitials(whole);
  const goal = starts || keystrokes(whole);
  const list = starts ? doc.first : doc.flat;
  if (list[0].startsWith(goal)) return 84;
  // 회사·직업의 다른 이름(82) > 제목에 보이는 낱말(81) > 글에 숨겨 둔 말(80)
  const hidden = list.some((text) => text.startsWith(goal));
  if (hidden && doc.name) return 82;
  if (!starts && doc.titleWords.includes(`|${goal}`)) return 81;
  if (hidden) return 80;
  if ((starts ? doc.firstWords : doc.flatWords).includes(`|${goal}`)) return 62;
  // 가운데에서 맞는 것 — 첫소리는 이름과 숨은 말에서만 본다(긴 제목에서는 "ㅁㄴㅇㄹ"도 어딘가에 걸린다). 한 글자로는 찾지 않는다
  return goal.length > (starts ? 1 : 3) && (starts ? list.slice(1) : list).some((text) => text.includes(goal)) ? 40 : 0;
}

/** 친 금액 — 연봉은 500만~2억원, 월급은 160만~2,000만원에만 쪽이 있다 */
export function amountAnswer(query: string): SearchAmountAnswer | null {
  const amount = parseSearchAmount(query);
  if (!amount) return null;
  const { kind, manwon } = amount;
  if (kind === "monthly") {
    if (manwon < 155 || manwon > 2_025) return null;
    const monthly = nearestStaticMonthlyAmount(manwon * 10_000);
    return { kind, manwon, entry: { title: `월급 ${(monthly / 10_000).toLocaleString("ko-KR")}만원 실수령액`, href: `/monthly/${monthly}`, category: "연봉", description: "세전 월급에서 4대보험·세금을 뺀 금액" } };
  }
  if (manwon < 475 || manwon > 20_250) return null;
  const step = manwon <= 10_000 ? 50 : 500;
  const annual = Math.min(20_000, Math.max(500, Math.round(manwon / step) * step));
  const eok = Math.floor(annual / 10_000);
  const rest = annual % 10_000;
  const label = `${eok ? `${eok}억${rest ? " " : ""}` : ""}${rest ? `${rest.toLocaleString("ko-KR")}만` : ""}원`;
  return { kind, manwon, entry: { title: `연봉 ${label} 실수령액`, href: `/salary/${annual * 10_000}`, category: "연봉", description: "세후 월급과 4대보험·소득세 내역" } };
}

export interface NearestResult {
  entries: SearchEntry[];
  /** 고쳐서 찾은 말 — 한/영 자판을 바꾸지 않고 쳤을 때("tkatjd" → "삼성") */
  asked?: string;
}

/** 두 회사를 함께 물을 때 이름 사이와 뒤에 오는 말 */
const VERSUS = /(?:vs|versus|대비|비교|연봉|초봉|월급|급여|신입|어디|누가)/g;
const PARTICLES = ["이랑", "하고", "랑", "과", "와", "이나", "나", "대"];

export function createSearch(entries: readonly SearchEntry[]) {
  // 처음 찾을 때 한 번 만든다
  let docs: Doc[] | null = null;
  const all = () => (docs ??= entries.map(prepare));
  // 이름과 다른 이름 → 회사(자기 쪽이 있는 곳만). 같은 이름이 둘이면 먼저 나온 곳
  let names: Map<string, SearchEntry> | null = null;
  const companyOf = (name: string) => {
    if (!names) {
      names = new Map();
      for (const doc of all()) if (/^\/salary-db\/[^/]+$/.test(doc.entry.href) && doc.name) for (const text of [doc.name, ...doc.words]) if (text.length > 1 && !names.has(text)) names.set(text, doc.entry);
    }
    return names.get(name);
  };
  /** "네이버 카카오"·"삼성전자 vs 하이닉스 연봉 비교" — 두 회사를 나란히 견주는 쪽. 한 회사의 이름이면 null */
  function pair(query: string): SearchEntry | null {
    const text = normalizeSearch(query);
    if (text.length < 4 || companyOf(text)) return null;
    const both = text.replace(VERSUS, "");
    if (!both || companyOf(both)) return null;
    for (let at = 2; at <= both.length - 2; at++) {
      const right = companyOf(both.slice(at));
      if (!right) continue;
      const before = both.slice(0, at);
      const left = companyOf(before) ?? PARTICLES.map((tail) => (before.endsWith(tail) ? companyOf(before.slice(0, -tail.length)) : undefined)).find(Boolean);
      if (!left || left === right) continue;
      const id = (entry: SearchEntry) => entry.href.slice(entry.href.lastIndexOf("/") + 1);
      return { title: `${left.title} vs ${right.title} 비교`, href: `/company/compare#${id(left)}-vs-${id(right)}`, category: "도구", description: "직급별 연봉과 세후 월급을 나란히" };
    }
    return null;
  }
  const once = (list: SearchEntry[], limit: number) => {
    const seen = new Set<string>();
    return list.filter((entry) => !seen.has(entry.href) && seen.add(entry.href)).slice(0, limit);
  };

  /**
   * 쿼리로 검색 — 금액이면 그 금액 쪽, 아니면 제목 앞부분 > 이름+연봉·초봉 > 제목 안 > 낱말마다 맞음 > 설명·숨은 검색어 순위.
   * 띄어쓰기는 가리지 않는다. 치는 도중의 한글과 첫소리도 맞춘다. 다 맞는 것이 세 건이 안 되면 뜻이 있는 낱말 하나라도 맞는 항목으로 채운다.
   */
  function find(query: string, limit: number, loose: boolean): SearchEntry[] {
    const whole = normalizeSearch(query);
    if (!whole) return [];
    const tokens = searchTokens(query);
    // 영문 2~3자("TAI"·"PS")는 낱말의 첫 글자부터 맞아야 한다 — 띄어쓰기를 빼면 "KT AI Lab"·"원익IPS" 안에도 그 글자가 있다.
    const wordStart = /^[a-z]{2,3}$/.test(whole) ? new RegExp(`(^|[^a-z])${whole}`) : null;
    const korean = hasHangul(whole);
    // 한두 글자만 쳤으면 맞는 것이 수백 개다 → 많이 여는 쪽부터
    const short = korean && keystrokes(whole).length <= 3;
    const rank = (score: (doc: Doc) => number): SearchEntry[] =>
      all()
        .filter(({ plain }) => !wordStart || wordStart.test(plain))
        .map((doc) => ({ entry: doc.entry, score: score(doc) }))
        .filter((m) => m.score > 0)
        .sort((a, b) =>
          (short ? Number(b.score >= 80) - Number(a.score >= 80) || (a.entry.popular ?? 99) - (b.entry.popular ?? 99) : 0) ||
          b.score - a.score ||
          (a.entry.popular ?? 99) - (b.entry.popular ?? 99) ||
          (a.entry.priority ?? 99) - (b.entry.priority ?? 99) ||
          a.entry.title.length - b.entry.title.length)
        .map((m) => m.entry);

    const amount = amountAnswer(query);
    // 다른 이름이 친 말과 똑같은 회사는 그 말로 시작하는 제목보다 먼저다 — "현대차"는 현대차증권보다 현대자동차(회사 찾기와 같은 규칙)
    // 그 말을 제 이름으로 가진 쪽이 따로 있으면 그쪽이 먼저다 — "순경"은 경찰관(다른 이름이 순경)보다 순경 월급
    const isAlias = (doc: Doc) => Boolean(doc.name) && doc.words.includes(whole);
    const contested = all().some(isAlias);
    const alias = (doc: Doc) => (contested && doc.name === whole ? 102 : isAlias(doc) ? 101 : 0);
    const versus = loose && korean ? pair(query) : null;
    const found = [...(amount ? [amount.entry] : []), ...(versus ? [versus] : []), ...rank((doc) => Math.max(scoreSearch(doc, whole, tokens), alias(doc), korean ? scoreTyping(doc, whole) : 0))];
    if (loose && found.length < 3) found.push(...rank((doc) => scoreLoose(doc, tokens)));
    return once(found, limit);
  }
  const search = (query: string, limit = 8): SearchEntry[] => find(query, limit, true);

  /** 한두 낱자를 잘못 친 이름 — "삼셩전자", "퇴직굼" */
  function misspelt(query: string, limit: number): SearchEntry[] {
    const goal = searchName(query);
    // 두 글자까지는 잘못 친 것인지 알 수 없다
    const allowed = Math.min(3, Math.floor(keystrokes(goal).length / 4));
    if (!allowed) return [];
    const close = all()
      // 이름이 없는 것(계산기·글)은 제목의 앞부분과도 견준다 — "퇴직굼" → "퇴직금 세금 계산기"
      .map((doc) => ({ entry: doc.entry, far: Math.min(...[doc.name ?? doc.title, ...(doc.name ? [] : [doc.title.slice(0, goal.length)]), ...doc.words].map((name) => distance(goal, name, allowed))) }))
      .filter((m) => m.far <= allowed)
      .sort((a, b) => a.far - b.far || (a.entry.popular ?? 99) - (b.entry.popular ?? 99) || a.entry.title.length - b.entry.title.length)
      .map((m) => m.entry);
    return once(close, limit);
  }

  /** 맞는 것이 없을 때 — 한/영을 바꾸지 않은 글, 잘못 친 글자, 낱말을 하나씩 뺀 글 차례로 가장 가까운 것 */
  function nearest(query: string, limit = 3): NearestResult {
    const typed = fromQwerty(query);
    if (typed) {
      const entries = search(typed, limit);
      if (entries.length) return { entries, asked: typed };
    }
    const close = misspelt(query, limit);
    if (close.length) return { entries: close };
    const parts = query.trim().split(/\s+/);
    for (let drop = 1; drop < parts.length; drop++) {
      for (let at = 0; at + parts.length - drop <= parts.length; at++) {
        const entries = search(parts.slice(at, at + parts.length - drop).join(" "), limit);
        if (entries.length) return { entries };
      }
    }
    return { entries: [] };
  }

  /** 없는 주소(404)에서 — 같은 갈래의 가장 비슷한 주소, 그다음 주소에 적힌 말로 찾은 것 */
  function byPath(path: string, limit = 3): SearchEntry[] {
    const clean = decode(path).toLowerCase().split(/[?#]/)[0].replace(/\/+$/, "");
    const parts = clean.split("/").filter(Boolean);
    const last = parts.at(-1) ?? "";
    const folder = parts.slice(0, -1).map((part) => `/${part}`).join("");
    const allowed = Math.min(3, Math.floor(last.length / 4));
    const close = entries
      .map((entry) => {
        const at = entry.href.lastIndexOf("/");
        const slug = decode(entry.href.slice(at + 1)).toLowerCase();
        // 한쪽이 다른 쪽으로 시작하면(hyundai-motor · hyundai) 한 글자 다른 것과 같게 친다
        const far = !allowed || !slug ? 9 : last.startsWith(`${slug}-`) || slug.startsWith(`${last}-`) ? 1 : distance(last, slug, allowed);
        return { entry, far, same: entry.href.slice(0, at) === folder };
      })
      .filter((m) => m.far <= allowed)
      .sort((a, b) => a.far - b.far || Number(b.same) - Number(a.same) || (a.entry.popular ?? 99) - (b.entry.popular ?? 99))
      .map((m) => m.entry);
    const said = last.replace(/[-_.]+/g, " ").replace(/\b(?:html?|php|20\d\d)\b/g, " ").trim();
    // 낱말을 빼 가며 찾지는 않는다 — 뜻 없는 주소("/not-a-page")에 엉뚱한 쪽을 권하지 않게
    const byWords = said ? [...find(said, limit, false), ...misspelt(said, limit)] : [];
    return once([...close, ...byWords], limit);
  }

  return { search, nearest, byPath };
}
