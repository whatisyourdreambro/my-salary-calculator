// scripts/trend-radar/lib/site-map.mjs
// 사이트 색인 — 후보를 기존 가이드·정적 페이지에 연결한다(읽기 전용, 저장소 파일만).
//   · 한국어 가이드 카드: src/lib/guidesMeta.generated.ts 의 'guideCards: GuideCardMeta[] = ' 뒤 배열을
//     그대로 JSON.parse(코드젠 산출물이라 순수 JSON). lang === "ko" 만.
//   · 정적 라우트: src/app 아래 page.tsx. [동적]·(그룹)·@병렬 라우트·_비공개·api·en 폴더는 건너뛴다.
//   · 정적 제목: page.tsx → 같은 폴더 layout.tsx 순으로 metadata 선언의 title(없으면 buildToolMetadata 의 name)을 읽는다.
//     상수·도우미 함수 인자의 글자까지 따라가고 ${계산값} 은 비운다. 본문 카드의 title 은 절대 쓰지 않는다(없으면 빈 제목).
//   · 유사도: 한글·영숫자만 남긴 문자 바이그램 Jaccard. 후보마다 가이드 상위 3·페이지 상위 3.
//   · statuteMentions(법령명): page.tsx 와 같은 폴더(하위 폴더 제외) 파일에 법령명이 나오는 라우트 목록.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

// 배열 뒤에 붙이기(발행기 외 트렌드 스크립트에는 배열 메서드 이름까지 포함해 '푸시' 문자열을 두지 않는다 — trend-publish 게이트).
const put = (arr, ...vals) => {
  for (const v of vals) arr[arr.length] = v;
  return arr.length;
};

const GUIDE_MARK = "guideCards: GuideCardMeta[] = ";
const SKIP_DIR = /^(\[|\(|@|_|api$|en$|node_modules$)/;
const META_RE = /^export\s+(?:const|(?:async\s+)?function)\s+(?:metadata|generateMetadata)\b/m;
const LITERAL_RE = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g;

/** 가이드 카드 배열(한국어만). 형식이 바뀌면 예외 — 조용히 빈 목록을 돌려주지 않는다. */
export function loadGuideCards(repoRoot) {
  const file = join(repoRoot, "src", "lib", "guidesMeta.generated.ts");
  const src = readFileSync(file, "utf8");
  const start = src.indexOf(GUIDE_MARK);
  if (start < 0) throw new Error("guidesMeta.generated.ts 에서 guideCards 선언을 찾지 못함");
  const from = start + GUIDE_MARK.length;
  const end = src.indexOf("];", from);
  if (end < 0) throw new Error("guideCards 배열 끝(];)을 찾지 못함");
  const arr = JSON.parse(src.slice(from, end + 1));
  return arr
    .filter((g) => g && g.lang === "ko" && g.slug && g.title)
    .map((g) => ({ slug: g.slug, title: g.title, category: g.category || "", url: `/guides/${g.slug}` }));
}

/** from 부터 식 하나(따옴표·괄호 밖의 쉼표·세미콜론·닫는 괄호 앞까지) */
function expressionAt(src, from) {
  let depth = 0;
  for (let i = from; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      const quoted = new RegExp(LITERAL_RE.source, "y"); // 이 자리에서 시작하는 문자열 하나
      quoted.lastIndex = i;
      const m = quoted.exec(src);
      if (!m) return src.slice(from, i);
      i += m[0].length - 1;
    } else if ("([{".includes(ch)) depth += 1;
    else if (")]}".includes(ch)) {
      if (depth === 0) return src.slice(from, i);
      depth -= 1;
    } else if (depth === 0 && (ch === "," || ch === ";")) return src.slice(from, i);
  }
  return src.slice(from);
}

/** 식 안의 첫 한글 문자열(조건식이면 두 갈래에 다 있는 낱말만 — '확정'·'예상' 처럼 갈리는 말은 뺀다). 이름만 있으면 같은 파일의 const 를 따라가고, 풀 수 없는 ${…} 는 비운다. */
function koreanText(expr, src, depth = 0) {
  if (depth > 3) return "";
  const constant = (name) => {
    const m = new RegExp(`^(?:export\\s+)?const\\s+${name}\\b[^=\\n]*=\\s*`, "m").exec(src);
    return m ? koreanText(expressionAt(src, m.index + m[0].length), src, depth + 1) : "";
  };
  const id = /^\s*([A-Za-z_]\w*)\s*$/.exec(expr);
  if (id) return constant(id[1]);
  const found = [];
  for (const [lit] of expr.matchAll(LITERAL_RE)) {
    let v = lit.slice(1, -1);
    if (lit[0] === "`") v = v.replace(/\$\{([^{}]*)\}/g, (_, inner) => (/^\w+$/.test(inner) ? constant(inner) : ""));
    v = v.replace(/\\(.)/g, "$1").replace(/\s+/g, " ").trim();
    if (!/[가-힣]/.test(v) || v.includes("%s")) continue; // '%s | 사이트 이름' 은 제목 틀이라 뺀다
    put(found, v);
  }
  if (!found.length) return "";
  if (found.length > 1 && /^[^"'`,()[\]{}?]*\?(?![.?])/.test(expr)) {
    const other = new Set(found[1].split(" "));
    const common = found[0].split(" ").filter((w) => other.has(w)).join(" ");
    if (/[가-힣]/.test(common)) return common;
  }
  // yearEndLeadTitle("체크리스트") 는 화면 제목 앞에 '연말정산' 을 붙이는 도우미다(src/lib/yearEndSeason.ts)
  return /^\s*yearEndLeadTitle\(/.test(expr) ? `연말정산 ${found[0]}` : found[0];
}

/** 파일의 metadata 제목. 선언이 없거나 글자를 알 수 없으면 "" */
export function metadataTitle(text) {
  const src = text.replace(/\r\n/g, "\n").replace(/^\s*\/\/.*$/gm, "");
  const m = META_RE.exec(src);
  if (!m) return "";
  const rest = src.slice(m.index);
  // 'export const metadata = 이름;' 처럼 한 줄로 끝난 선언은 그 줄까지만 본다(뒤따르는 화면 코드의 카드 제목을 읽지 않게)
  const line = /^export\s+const[^\n]*;[ \t]*(?=\n|$)/.exec(rest);
  const end = line ? line[0].length : rest.search(/\n[})][^\n]*(?:\n|$)/);
  const block = end < 0 ? rest : rest.slice(0, end);
  for (const key of /buildToolMetadata\(/.test(block) ? ["title", "name"] : ["title"]) {
    const k = new RegExp(`\\b${key}\\s*:\\s*`).exec(block);
    const title = k ? koreanText(expressionAt(block, k.index + k[0].length), src) : "";
    if (title) return title;
  }
  return "";
}

/** src/app 을 돌며 정적 라우트 목록 [{route, title, dir}] */
export function walkRoutes(repoRoot) {
  const appDir = join(repoRoot, "src", "app");
  const out = [];
  const visit = (dir, segs) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    if (entries.some((e) => e.isFile() && e.name === "page.tsx")) {
      const route = segs.length ? `/${segs.join("/")}` : "/";
      let title = "";
      for (const f of ["page.tsx", "layout.tsx"]) {
        const p = join(dir, f);
        if (!title && existsSync(p)) title = metadataTitle(readFileSync(p, "utf8"));
      }
      // 연도를 상수로 넣은 제목은 연도가 비므로 주소의 연도를 붙인다('같은 연도의 기존 페이지' 판정에 쓴다)
      const year = /-(20\d{2})$/.exec(route)?.[1];
      if (title && year && !/20\d{2}/.test(title)) title += ` ${year}`;
      put(out, { route, title, dir });
    }
    for (const e of entries) {
      if (!e.isDirectory() || SKIP_DIR.test(e.name)) continue;
      visit(join(dir, e.name), [...segs, e.name]);
    }
  };
  visit(appDir, []);
  return out.sort((a, b) => a.route.localeCompare(b.route));
}

/** 한글·영숫자만 남긴 정규형 */
export function normalizeForSim(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^가-힣a-z0-9]/g, "");
}

export function bigrams(s) {
  const n = normalizeForSim(s);
  const set = new Set();
  for (let i = 0; i < n.length - 1; i += 1) set.add(n.slice(i, i + 2));
  return set;
}

export function jaccard(a, b) {
  const A = a instanceof Set ? a : bigrams(a);
  const B = b instanceof Set ? b : bigrams(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter += 1;
  return inter / (A.size + B.size - inter);
}

/**
 * 사이트 색인. 파일 본문(statuteMentions 용)은 처음 필요할 때만 읽는다.
 * @param {string} repoRoot
 */
export function loadSiteIndex(repoRoot) {
  const guides = loadGuideCards(repoRoot).map((g) => ({ ...g, grams: bigrams(g.title) }));
  const routes = walkRoutes(repoRoot);
  const pages = routes.filter((r) => r.title).map((r) => ({ route: r.route, title: r.title, grams: bigrams(r.title) }));
  let texts = null;
  const routeTexts = () => {
    if (texts) return texts;
    texts = routes.map((r) => {
      let body = "";
      for (const e of readdirSync(r.dir, { withFileTypes: true })) {
        if (e.isFile() && /\.(tsx?|mdx?)$/.test(e.name)) body += readFileSync(join(r.dir, e.name), "utf8");
      }
      return { route: r.route, text: normalizeDots(body) };
    });
    return texts;
  };
  return { guides, pages, routes: routes.map((r) => r.route), routeTexts };
}

/** 가운뎃점 표기 통일(·ㆍ・･ → ·) */
export function normalizeDots(s) {
  return String(s || "").replace(/[ㆍ・･‧]/g, "·");
}

/** 제목과 가장 비슷한 가이드 3·페이지 3 */
export function topMatches(title, index, n = 3) {
  const g = bigrams(title);
  const rank = (list, pick) =>
    list
      .map((x) => ({ ...pick(x), score: Math.round(jaccard(g, x.grams) * 1000) / 1000 }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || String(a.title).localeCompare(String(b.title)))
      .slice(0, n);
  return {
    guides: rank(index.guides, (x) => ({ slug: x.slug, title: x.title, url: x.url })),
    pages: rank(index.pages, (x) => ({ route: x.route, title: x.title })),
  };
}

/**
 * 법령명이 page.tsx 또는 같은 폴더 파일에 나오는 라우트.
 * 시행령·시행규칙 이름으로 못 찾으면 모법 이름으로 한 번 더 찾는다.
 */
export function statuteMentions(name, index) {
  const exact = normalizeDots(name).trim();
  const base = exact.replace(/\s*(시행령|시행규칙)$/, "");
  const find = (needle) => index.routeTexts().filter((r) => r.text.includes(needle)).map((r) => r.route);
  const hits = find(exact);
  return hits.length || base === exact ? hits : find(base);
}
