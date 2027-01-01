// scripts/import-occupation-facts.ts
//
// 직업마다 '급여가 정해지는 방식'을 공식 자료에서 찾아 적은 JSON → src/data/occupations/facts/<주소>.ts 와 index.ts
//
//   npx tsx scripts/import-occupation-facts.ts --in <JSON 폴더>             옮긴다(이미 옮긴 것은 달라졌을 때만 다시 쓴다)
//   npx tsx scripts/import-occupation-facts.ts --in <JSON 폴더> --check     쓰지 않고 살펴만 본다(옮길 것이나 틀린 곳이 있으면 종료 코드 1)
//   --force  손으로 고친 .ts 도 JSON 의 글로 덮어쓴다      --prune  JSON 이 없어진 .ts 를 지운다
//
// 파일 하나 = 직업 하나: { slug, name, checkedOn, lead, blocks[{title, text?[], rows?[[항목, 값]]}], path, faq[{q, a}], links[{href, label}], sources[{label, url}] }
// JSON 이 정본이다. 글을 고칠 때는 JSON 을 고치고 다시 옮긴다. .ts 를 손으로 고쳤다면 지문이 맞지 않으므로 덮어쓰지 않고 알려 준다.
// 틀린 파일은 옮기지 않고 까닭을 적는다(나머지는 옮긴다). [주의]는 옮기되 사람이 볼 것 — 특히 고용보험·채용공고 값은
// 직업이 아니라 소분류 묶음의 값이라, 묶음 이름 없이 그 직업의 값처럼 적으면 틀린 말이 된다. 두 직업에 같은 문장이나
// 이름과 숫자만 갈아 끼운 문장이 있어도 알려 준다(그대로 두면 시험이 막는다). 네트워크를 쓰지 않는다.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ANSWERED_ELSEWHERE } from "../src/data/occupations/existingJobs";
import { OCCUPATION_PAY_GROUPS, occupations } from "../src/data/occupations/occupations.generated";
import type { OccupationFactBlock, OccupationFacts } from "../src/data/occupations/types";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/data/occupations/facts");
const pages = new Map(occupations.filter((o) => o.slug && !(o.code in ANSWERED_ELSEWHERE)).map((o) => [o.slug!, o]));

/** 새해에 틀려지는 말과 부풀린 말 — 직업별 급여 안내(src/data/jobPay)의 시험과 같은 목록 */
export const BANNED_WORDS = /올해|내년|작년|지난해|이번 달|다음 달|조만간|완벽|꿀팁|최고의|무조건|추정/;
/** 출처로 쓰지 않는 곳 */
export const BANNED_SOURCES = /blog|tistory|brunch|namu\.wiki|wikipedia|jobkorea|saramin|jobplanet|teamblind|cafe\./;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const tidy = (value: unknown): string => (typeof value === "string" || typeof value === "number" ? String(value).replace(/\s+/g, " ").trim() : "");
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** 글 전부 — 되풀이와 금지어를 볼 때 쓴다 */
export const factTexts = (f: OccupationFacts): string[] => [
  f.lead,
  ...f.blocks.flatMap((b) => [b.title, ...(b.text ?? []), ...(b.rows ?? []).flat()]),
  f.path,
  ...f.faq.flatMap((item) => [item.q, item.a]),
];

/** 이보다 짧은 문장('면허는 없습니다' 같은 말)은 겹쳐도 된다 */
const MASKED_MIN = 16;
/**
 * 이름과 숫자를 가린 문장 → 원래 문장. 두 직업의 가린 문장이 같으면 이름과 숫자만 갈아 끼운 글이다.
 * 표의 줄과 소제목, 링크 이름은 보지 않는다(같은 항목을 재면 같은 것이 당연하다).
 */
export function maskedSentences(f: OccupationFacts): Map<string, string> {
  const page = pages.get(f.slug);
  const names = [f.name, page?.name ?? "", page?.name.replace(/\([^)]*\)/g, "") ?? "", OCCUPATION_PAY_GROUPS[page?.payGroup ?? ""]?.name ?? ""].filter(Boolean).sort((a, b) => b.length - a.length);
  const texts = [f.lead, ...f.blocks.flatMap((b) => b.text ?? []), f.path, ...f.faq.flatMap((item) => [item.q, item.a])];
  const out = new Map<string, string>();
  for (const sentence of texts.flatMap((text) => text.split(/(?<=[.?!])\s+/))) {
    const masked = names.reduce((text, name) => text.replaceAll(name, "○"), sentence).replace(/\d[\d,.]*/g, "#");
    if (masked.length >= MASKED_MIN) out.set(masked, sentence);
  }
  return out;
}

export interface FactReport {
  facts: OccupationFacts | null;
  errors: string[];
  notes: string[];
}

export function readFact(raw: unknown, fileSlug: string): FactReport {
  const errors: string[] = [];
  const notes: string[] = [];
  if (!isRecord(raw)) return { facts: null, errors: ["JSON 이 객체가 아님"], notes };
  const slug = tidy(raw.slug);
  const page = pages.get(slug);
  if (!page) return { facts: null, errors: [`쪽이 없는 주소: ${slug || "(비어 있음)"}`], notes };
  if (slug !== fileSlug) errors.push(`파일 이름과 slug 가 다름: ${fileSlug} / ${slug}`);
  if (tidy(raw.name) !== page.searchName) errors.push(`이름이 다름: ${tidy(raw.name)} / ${page.searchName}`);

  const blocks: OccupationFactBlock[] = list(raw.blocks).flatMap((block, i) => {
    if (!isRecord(block) || !tidy(block.title)) {
      errors.push(`blocks[${i}] 에 제목이 없음`);
      return [];
    }
    const text = (typeof block.text === "string" ? [block.text] : list(block.text)).map(tidy).filter(Boolean);
    const rows = list(block.rows).flatMap((row): [string, string][] => {
      const [item, value, ...rest] = list(row).map(tidy);
      if (!item || !value || rest.length) {
        errors.push(`blocks[${i}] 표의 줄은 [항목, 값] 두 칸이어야 함: ${JSON.stringify(row)}`);
        return [];
      }
      return [[item, value]];
    });
    if (!text.length && !rows.length) errors.push(`blocks[${i}] ${tidy(block.title)} 에 글도 표도 없음`);
    return [{ title: tidy(block.title), ...(text.length ? { text } : {}), ...(rows.length ? { rows } : {}) }];
  });
  const pick = <K extends string>(value: unknown, name: string, keys: readonly K[]) =>
    list(value).flatMap((item, i): Record<K, string>[] => {
      const out = Object.fromEntries(keys.map((key) => [key, isRecord(item) ? tidy(item[key]) : ""])) as Record<K, string>;
      if (keys.every((key) => out[key])) return [out];
      errors.push(`${name}[${i}] 에 ${keys.join("·")} 가 다 있어야 함`);
      return [];
    });
  const facts: OccupationFacts = {
    slug,
    name: page.searchName!,
    checkedOn: tidy(raw.checkedOn),
    lead: tidy(raw.lead),
    blocks,
    path: tidy(raw.path),
    faq: pick(raw.faq, "faq", ["q", "a"]),
    links: pick(raw.links, "links", ["href", "label"]),
    sources: pick(raw.sources, "sources", ["label", "url"]),
  };

  if (!/^20\d\d-\d\d-\d\d$/.test(facts.checkedOn)) errors.push(`checkedOn 은 YYYY-MM-DD: ${facts.checkedOn}`);
  if (blocks.length && !facts.lead) errors.push("lead 가 비어 있음");
  if (blocks.length && facts.sources.length < 2) errors.push(`출처가 ${facts.sources.length}곳 — 직접 연 공식 자료 두 곳 이상`);
  if (facts.faq.length !== 3) errors.push(`질문이 ${facts.faq.length}개 — 세 개여야 함`);
  for (const link of facts.links) if (!/^\/(?!\/)/.test(link.href)) errors.push(`사이트 안 주소가 아님: ${link.href}`);
  for (const { url } of facts.sources) {
    if (!/^https:\/\/[^/\s]+/.test(url)) errors.push(`https 주소가 아님: ${url}`);
    else if (BANNED_SOURCES.test(new URL(url).hostname)) errors.push(`출처로 쓰지 않는 곳: ${url}`);
  }
  if (new Set(facts.sources.map((s) => s.url)).size !== facts.sources.length) errors.push("같은 출처가 두 번 있음");
  for (const text of factTexts(facts)) {
    const word = BANNED_WORDS.exec(text)?.[0];
    if (word) errors.push(`쓰지 않는 말 '${word}': ${text}`);
  }

  if (facts.lead.length > 260) notes.push(`lead 가 김(${facts.lead.length}자)`);
  if (!facts.path) notes.push("path 가 비어 있음");
  const group = OCCUPATION_PAY_GROUPS[page.payGroup ?? ""];
  if (group) {
    const values = new Set([...group.insured, ...group.offered].map(([, manwon]) => `${manwon.toLocaleString("ko-KR")}만`));
    for (const text of factTexts(facts)) {
      if (/고용보험|월평균 ?보수|공고|제시임금/.test(text) && !text.includes(group.name) && [...values].some((v) => text.includes(v))) {
        notes.push(`'${group.name}' 묶음 전체의 값인데 묶음 이름이 없음: ${text}`);
      }
    }
  }
  return { facts: errors.length ? null : facts, errors, notes };
}

const fingerprint = (body: string) => createHash("sha256").update(body).digest("hex").slice(0, 12);
const varName = (slug: string) => slug.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

export function renderFact(facts: OccupationFacts): string {
  const body = ['import type { OccupationFacts } from "../types";', "", `export const facts: OccupationFacts = ${JSON.stringify(facts, null, 2)};`, ""].join("\n");
  return `// ${facts.name} — scripts/import-occupation-facts.ts 가 JSON 에서 옮긴 글. 고칠 때는 JSON 을 고치고 다시 옮긴다. 지문 ${fingerprint(body)}\n${body}`;
}

/** 손으로 고친 파일인지 — 첫 줄의 지문과 나머지 글이 맞지 않으면 참 */
export function isHandEdited(source: string): boolean {
  const text = source.replace(/\r\n/g, "\n");
  const cut = text.indexOf("\n") + 1;
  return /지문 ([0-9a-f]{12})/.exec(text.slice(0, cut))?.[1] !== fingerprint(text.slice(cut));
}

export function renderIndex(slugs: readonly string[]): string {
  const sorted = [...slugs].sort();
  return [
    "// AUTO-GENERATED by scripts/import-occupation-facts.ts — 손으로 고치지 않는다.",
    'import type { OccupationFacts } from "../types";',
    ...sorted.map((slug) => `import { facts as ${varName(slug)} } from "./${slug}";`),
    "",
    "/** 주소 → 급여가 정해지는 방식. 없는 직업은 쪽에서 그 부분을 그리지 않는다 */",
    `export const occupationFacts: Readonly<Record<string, OccupationFacts>> = {${sorted.length ? "" : "};"}`,
    ...sorted.map((slug) => `  ${JSON.stringify(slug)}: ${varName(slug)},`),
    ...(sorted.length ? ["};"] : []),
    "",
  ].join("\n");
}

const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8").replace(/\r\n/g, "\n") : null);

function main(argv: readonly string[]): number {
  const at = argv.indexOf("--in");
  const folder = at < 0 ? undefined : argv[at + 1];
  if (!folder || !existsSync(folder)) throw new Error("사용법: npx tsx scripts/import-occupation-facts.ts --in <JSON 폴더> [--check] [--force] [--prune]");
  const [check, force, prune] = ["--check", "--force", "--prune"].map((flag) => argv.includes(flag));
  mkdirSync(OUT, { recursive: true });

  const files = readdirSync(folder).filter((f) => f.endsWith(".json")).sort();
  const changed: string[] = [];
  let wrong = 0;
  let edited = 0;
  const seen = new Map<string, string>();
  const seenMasked = new Map<string, { slug: string; sentence: string }>();
  for (const file of files) {
    const slug = file.slice(0, -5);
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(join(folder, file), "utf8").replace(/^\uFEFF/, ""));
    } catch (error) {
      raw = null;
      console.error(`[틀림] ${file}: JSON 을 읽지 못함 — ${error instanceof Error ? error.message : error}`);
      wrong += 1;
      continue;
    }
    const { facts, errors, notes } = readFact(raw, slug);
    errors.forEach((e) => console.error(`[틀림] ${file}: ${e}`));
    notes.forEach((n) => console.warn(`[주의] ${file}: ${n}`));
    if (!facts) {
      wrong += 1;
      continue;
    }
    for (const sentence of new Set(factTexts(facts).flatMap((t) => t.split(/(?<=[.?!])\s+/)).filter((s) => s.length >= 18))) {
      if (seen.has(sentence)) console.warn(`[주의] ${file}: ${seen.get(sentence)} 와 같은 문장 — ${sentence}`);
      else seen.set(sentence, slug);
    }
    for (const [masked, sentence] of maskedSentences(facts)) {
      const before = seenMasked.get(masked);
      if (!before) seenMasked.set(masked, { slug, sentence });
      else if (before.sentence !== sentence) console.warn(`[주의] ${file}: ${before.slug} 와 이름·숫자만 다른 문장 — ${sentence}`);
    }
    const target = join(OUT, `${slug}.ts`);
    const current = read(target);
    const next = renderFact(facts);
    if (current === next) continue;
    if (current !== null && isHandEdited(current) && !force) {
      console.warn(`[주의] ${file}: ${slug}.ts 를 손으로 고친 흔적이 있어 그대로 둠(덮어쓰려면 --force)`);
      edited += 1;
      continue;
    }
    changed.push(slug);
    if (!check) writeFileSync(target, next);
  }

  const known = new Set(files.map((f) => f.slice(0, -5)));
  const present = readdirSync(OUT).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.slice(0, -3));
  const orphans = present.filter((slug) => !known.has(slug));
  if (orphans.length) console.warn(`[주의] JSON 이 없는 글 ${orphans.length}개${prune ? " 를 지움" : "(지우려면 --prune)"}: ${orphans.join(", ")}`);
  if (prune && !check) orphans.forEach((slug) => rmSync(join(OUT, `${slug}.ts`)));
  const kept = [...new Set([...present, ...(check ? [] : changed)])].filter((slug) => !(prune && orphans.includes(slug)));
  const index = renderIndex(kept);
  const indexChanged = read(join(OUT, "index.ts")) !== index;
  if (indexChanged && !check) writeFileSync(join(OUT, "index.ts"), index);

  console.log(`[import-occupation-facts] JSON ${files.length}개 · ${check ? "옮길 것" : "옮김"} ${changed.length} · 틀림 ${wrong} · 손으로 고친 것 ${edited} · 쪽 ${pages.size}개 가운데 글이 있는 직업 ${kept.length}개`);
  const missing = [...pages.keys()].filter((slug) => !kept.includes(slug));
  if (missing.length && missing.length < pages.size) console.log(`  글이 없는 직업 ${missing.length}개: ${missing.join(", ")}`);
  return wrong || (check && (changed.length || indexChanged)) ? 1 : 0;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
