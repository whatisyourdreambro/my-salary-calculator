// 사이트 그림(components/art, 2027-01-01)이 지켜야 할 것: 가볍고, 광고 옆에서는 반응하지 않고, 화면 읽기 도구를 방해하지 않고, 주소 표가 방문자에게 통째로 가지 않는다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Art from "@/components/art/Art";
import { relatedArt } from "@/components/RelatedCalculators";
import { BONUS_CALCS } from "@/data/bonusCalcHub";
import { allCompanies } from "@/data/companies";
import { industriesData } from "@/data/industriesData";
import { allOccupationPages } from "@/data/occupations";
import { CARD_STILLS } from "@/lib/art/cardStills";
import { GUIDE_STILLS } from "@/lib/art/guideStills";
import { ART_MOVES } from "@/lib/art/moves";
import { ART_NAMES } from "@/lib/art/names";
import { ART_TABLES, companyArt, industryArt, isArtName, jobArt } from "@/lib/art/pick";
import { ART_STILLS } from "@/lib/art/stills";
import { CATEGORY_RECOMMENDATIONS } from "@/lib/relatedCalculators";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { jobsData } from "@/data/jobsData";
import { regionsData } from "@/data/regionsData";

const read = (file: string) => readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const sources = readdirSync("src", { recursive: true, encoding: "utf8" }).map((f) => `src/${f.replace(/\\/g, "/")}`).filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__"));
const folder = "src/assets/art";

describe("그림 파일", () => {
  it("이름마다 큰 그림과 작은 그림이 AVIF 와 WebP 로 있고, 폴더에 남는 파일이 없다", () => {
    const wanted = ART_NAMES.flatMap((name) => [`${name}-big.avif`, `${name}.webp`, `${name}-s.avif`, `${name}-s.webp`, ...(ART_MOVES[name] ? [`${name}.avif`] : [])]);
    expect(readdirSync(folder).sort()).toEqual([...wanted].sort());
    expect(Object.keys(ART_STILLS).sort()).toEqual([...ART_NAMES].sort());
  });

  it("큰 그림 8KB(WebP 10KB), 작은 그림 3KB(WebP 4.5KB), 움직이는 그림 37KB 를 넘지 않는다", () => {
    for (const name of ART_NAMES) {
      const size = (file: string) => statSync(`${folder}/${file}`).size;
      expect(size(`${name}-big.avif`), name).toBeLessThanOrEqual(8 * 1024);
      expect(size(`${name}.webp`), name).toBeLessThanOrEqual(10 * 1024);
      expect(size(`${name}-s.avif`), name).toBeLessThanOrEqual(3 * 1024);
      expect(size(`${name}-s.webp`), name).toBeLessThanOrEqual(4.5 * 1024);
      if (ART_MOVES[name]) expect(size(`${name}.avif`), name).toBeLessThanOrEqual(37 * 1024);
    }
  });
});

describe("그림 부품", () => {
  it("장식이다 — 화면 읽기 도구에 숨기고, 크기를 적어 자리가 밀리지 않고, 첫 화면의 큰 그림과 다투지 않는다", () => {
    const html = renderToStaticMarkup(createElement(Art, { name: "chip", big: true, tap: true, className: "h-14 w-14" }));
    expect(html).toContain('data-art="chip"');
    expect(html).toContain('data-art-tap=""');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toMatch(/<img [^>]*alt=""/);
    expect(html).toContain('width="240" height="240"');
    expect(html).toMatch(/fetchPriority="low"/i);
    expect(html).toMatch(/<source srcSet="[^"]*chip-big[^"]*\.avif[^"]*" type="image\/avif"\/>/i);
    expect(html).not.toContain("loading=");
    const small = renderToStaticMarkup(createElement(Art, { name: "chip", lazy: true }));
    expect(small).toContain('width="128" height="128"');
    expect(small).toContain('loading="lazy"');
  });

  it("그림 주소 표는 방문자 스크립트에 실리지 않는다 — 눌러서 바뀌는 부품이 몇 다리를 건너서도 읽지 않고, 가져오는 이름에 ?art 가 붙어 있다", () => {
    // use client 파일에서 시작해 가져오기를 끝까지 따라간다(형식만 가져오는 것은 빼고)
    const all = new Set(sources);
    const target = (from: string, spec: string) => {
      const base = spec.startsWith("@/") ? `src/${spec.slice(2)}` : spec.startsWith(".") ? path.posix.join(path.posix.dirname(from), spec) : "";
      return base && ["", ".tsx", ".ts", "/index.ts", "/index.tsx"].map((end) => base + end).find((file) => all.has(file));
    };
    const reached = new Map<string, string>();
    const queue = sources.filter((file) => /^(?:\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/|\s)*["']use client["']/.test(read(file)));
    for (const file of queue) reached.set(file, "");
    for (let file = queue.pop(); file; file = queue.pop()) {
      for (const [, still, late] of read(file).matchAll(/(?:^|\n)\s*(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const next = target(file, still || late);
        if (next && !reached.has(next)) { reached.set(next, file); queue.push(next); }
      }
    }
    for (const table of ["src/lib/art/stills.ts", "src/lib/art/urls.ts", "src/lib/art/pick.ts"]) expect(reached.get(table), table).toBeUndefined();
    expect(reached.has("src/lib/art/cardStills.ts")).toBe(true); // 추천 카드의 그림 파일은 방문자 쪽 빌드가 내보낸다
    // Next 는 서버 부품이 가져온 그림도 이름이 .avif·.webp 로 끝나면 방문자 스크립트에 싣는다(320KB) — stills.ts 머리말
    for (const table of ["stills", "cardStills", "guideStills"]) expect(read(`src/lib/art/${table}.ts`), table).not.toMatch(/\.(?:avif|webp)"/);
    expect(sources.filter((file) => /^import [^\n]*assets\/art\/[^"]*\.(?:avif|webp)"/m.test(read(file)))).toEqual([]);
    // 서버와 눌러서 바뀌는 부품이 함께 쓰는 추천 카드만 작은 표(cardStills)를 따로 갖는다 — 쓰는 그림만 담는다(아래 '추천 카드'), 스물여섯 개를 넘기지 않는다
    expect(Object.keys(CARD_STILLS).length).toBeLessThanOrEqual(26);
    for (const [name, { avif, webp }] of [...Object.entries(CARD_STILLS), ...Object.entries(GUIDE_STILLS)]) {
      expect(avif, name).toContain(`/${name}-s.avif`);
      expect(webp, name).toContain(`/${name}-s.webp`);
    }
    expect(sources.filter((file) => /^import (?!type).*lib\/art\/moves"/m.test(read(file)))).toEqual(["src/lib/motion/art.ts"]);
  });

  it("손가락으로 누르는 그림(tap)은 링크나 단추 안에 두지 않는다", () => {
    for (const file of sources) for (const [, inside] of read(file).matchAll(/<(?:a|Link|button)\b[^>]*>((?:(?!<\/(?:a|Link|button)>)[\s\S])*)<\/(?:a|Link|button)>/g)) {
      expect(/<Art\b[^>]*\btap\b/.test(inside), `${file}: ${inside.slice(0, 80)}`).toBe(false);
    }
  });

  it("그림은 저절로 움직이지 않는다 — 누르거나 마우스를 올릴 때만 움직이고, 움직이는 파일과 불꽃은 그때 받는다 (2027-01-02 운영자 결정)", () => {
    const play = read("src/lib/motion/art.ts");
    expect(play).not.toMatch(/IntersectionObserver|data-art-auto|setInterval|^import (?!type)[^\n]*(?:burst|\.css)"/m);
    expect(play.match(/void play\(/g)).toHaveLength(2); // pointerover(마우스), click(data-art-tap)
    expect(play).toContain('import("./burst").then(');
    expect(Number(/ART_MS = (\d+)/.exec(play)?.[1])).toBeLessThanOrEqual(5000); // WCAG 2.2.2
    for (const file of sources) expect(read(file), file).not.toMatch(/data-art-auto|<Art(?:Picture)? [^>]*\bauto\b/);
    // 손가락으로 쓰는 기기는 누르는 그림이 있는 쪽에서만 이 조각을 받는다
    expect(read("src/lib/motion/runtime.ts")).toContain('matchMedia("(hover:hover)").matches ? "[data-art]" : "[data-art-tap]"');
  });

  it("광고에서 120px 안쪽의 그림은 눌리지 않는다 — 광고 바로 아래에 서는 직업·업종 쪽의 그림에는 tap 이 없다", () => {
    const play = read("src/lib/motion/art.ts");
    expect(play).toContain("export const ART_AD_GAP = 120;");
    expect(play).toMatch(/busy\.has\(art\)[^\n]*calm\(\) \|\| byAd\(art\)\) return false;/);
    expect(play).toContain("if (!art || calm() || byAd(art)) return;");
    for (const file of ["src/components/art/CornerArt.tsx", "src/app/industry/[slug]/page.tsx", "src/app/job/[slug]/page.tsx", "src/app/job/[slug]/OccupationPage.tsx", "src/app/salary-db/compare/[slug]/page.tsx"]) {
      expect(read(file), file).not.toMatch(/<Art\b[^>]*\btap\b/);
    }
  });
});

describe("첫 화면의 크기", () => {
  it("회사 쪽의 그림은 가장 짧은 글보다 작다 — 그림이 첫 화면에서 가장 큰 것이 되면 LCP 가 그림을 기다린다", () => {
    const css = read("src/components/art/art.css");
    expect(read("src/app/salary-db/[id]/page.tsx")).toContain('<Art name={companyArt(company)} big tap className="ms-art-company" />');
    const widths = [...css.matchAll(/\.ms-art\.ms-art-company \{[^}]*\bwidth: ([\d.]+)rem;/g)].map((match) => Number(match[1]) * 16);
    expect(widths).toHaveLength(3);
    // 그림은 상자의 135% 로 그려진다. 2027-01-02 에 설명이 짧은 회사 열여섯 곳에서 잰 가장 큰 글의 넓이: 휴대폰 9,360, 768px 부터 10,600, 1024px 부터 13,392
    [9_360, 10_600, 13_392].forEach((text, i) => expect((widths[i] * 1.35) ** 2, `${widths[i]}px`).toBeLessThan(text * 0.92));
  });
});

describe("자동광고", () => {
  it("떠 있는 그림은 광고 위에 놓이지 않는다 — 구글이 같은 상자에 광고를 넣으면 그림이 사라진다", () => {
    const css = read("src/components/art/art.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const gone = /:has\(> \.google-auto-placed\) > :is\(([^)]*)\) \{ display: none; \}/.exec(css)![1].split(", ").map((name) => name.slice(1));
    // art.css 에서 그림을 띄우는 이름은 모두 들어 있다
    const floating = [...css.matchAll(/\.ms-art\.(ms-art-[\w-]+) \{ position: absolute;/g)].map((match) => match[1]);
    expect(floating).toEqual(["ms-art-company", "ms-art-head", "ms-art-corner", "ms-art-badge"]);
    expect(gone).toEqual([...floating, "ms-art-float"]);
    // 쪽의 스타일로 띄우는 두 곳은 ms-art-float 를 함께 단다
    expect(read("src/app/HomeClient.tsx")).toContain("className={`ms-art-float ${clockStyles.art}`}");
    expect(read("src/app/calc/samsung-bonus/page.tsx")).toContain('className="ms-art-float sim-art"');
  });
});

describe("고르기", () => {
  it("추천 카드의 그림은 데려가는 곳에 맞는다 — 뜻이 넓은 아이콘 이름을 그대로 물건 그림으로 옮기지 않고, 표에는 쓰는 그림만 있다", () => {
    const items = Object.values(CATEGORY_RECOMMENDATIONS).flat();
    const art = (path: string) => relatedArt(items.find((item) => item.path === path)!);
    // 2027-01-02: 소방 봉급표에 가스레인지, 교사에 말풍선, 복리에 전기 플러그, 단위 변환기에 금고가 섰었다
    expect(["/firefighter-pay-2027", "/teacher-pay-2027", "/police-pay-2027", "/civil-servant-pay-2027", "/military-pay-2026"].map(art)).toEqual(["firehelmet", "blackboard", "policecap", "gov", "armyhelmet"]);
    expect(["/tools/finance/compound", "/fire-calculator", "/national-pension-estimate-2026", "/tools/life/unit-converter", "/hub/daily-life", "/hub/insurance"].map(art)).toEqual(["plant", "piggy", "piggy", "ruler", "cart", "umbrella"]);
    // 같은 곳으로 가는 카드는 어느 목록에서나 같은 그림이다
    for (const item of items) expect(relatedArt(item), item.path).toBe(art(item.path));
    expect([...new Set(items.map(relatedArt))].sort()).toEqual(Object.keys(CARD_STILLS).sort());
  });

  it("표에 적은 이름은 모두 있는 그림이고, 없는 회사나 직업을 적지 않았다", () => {
    for (const table of Object.values(ART_TABLES)) for (const name of Object.values(table)) expect(isArtName(name), name).toBe(true);
    const ids = new Set(companyRepository.getAll().map((c) => c.id));
    expect(Object.keys(ART_TABLES.COMPANY).filter((id) => !ids.has(id))).toEqual([]);
    const raw = new Set(companyRepository.getAll().map((c) => c.industry));
    expect(Object.keys(ART_TABLES.DETAIL).filter((name) => !raw.has(name))).toEqual([]);
    const jobs = new Set(jobsData.map((job) => job.id));
    expect(Object.keys(ART_TABLES.JOB).filter((id) => !jobs.has(id))).toEqual([]);
    expect(Object.keys(ART_TABLES.INDUSTRY_HUB).sort()).toEqual(industriesData.map((industry) => industry.id).sort());
    expect(Object.keys(ART_TABLES.BONUS).sort()).toEqual(BONUS_CALCS.map((calc) => calc.slug).sort());
    expect(Object.keys(ART_TABLES.REGION).sort()).toEqual(regionsData.map((region) => region.id).sort());
    const occupations = new Set(allOccupationPages.map((page) => page.slug));
    expect(Object.keys(ART_TABLES.OCCUPATION).filter((slug) => !occupations.has(slug))).toEqual([]);
  });

  it("모든 회사와 주요 직업에 뜻이 맞는 그림이 있다 — 건물 그림(company)이나 가방으로 떨어지지 않는다", () => {
    expect(companyRepository.getAll().filter((c) => companyArt(c) === "company").map((c) => c.id)).toEqual([]);
    expect(jobsData.filter((job) => !(job.id in ART_TABLES.JOB)).map((job) => job.id)).toEqual([]);
    // 추천 목록은 업종 id 가 없는 자료를 쓴다 — 거기서도 같은 그림이 나온다
    const byId = new Map(companyRepository.getAll().map((c) => [c.id, companyArt(c)]));
    for (const c of allCompanies) expect(companyArt({ id: c.id, industry: c.industry }), c.id).toBe(byId.get(c.id) ?? companyArt(c));
    expect(allCompanies.filter((c) => companyArt(c) === "company").map((c) => c.id)).toEqual([]);
    expect(companyArt({ id: "sk-hynix", industryId: "semiconductor" })).toBe("hbm");
    expect(industryArt("bank")).toBe("bank");
    expect(industryArt(undefined)).toBe("company");
    expect(jobArt("nurse")).toBe("stethoscope");
  });
});
