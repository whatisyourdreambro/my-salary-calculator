// 사이트 그림(components/art, 2027-01-01)이 지켜야 할 것: 가볍고, 광고 옆에서는 반응하지 않고, 화면 읽기 도구를 방해하지 않고, 주소 표가 방문자에게 통째로 가지 않는다.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Art from "@/components/art/Art";
import { ART_MOVES } from "@/lib/art/moves";
import { ART_NAMES } from "@/lib/art/names";
import { ART_TABLES, companyArt, industryArt, isArtName, jobArt } from "@/lib/art/pick";
import { ART_STILLS } from "@/lib/art/stills";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { jobsData } from "@/data/jobsData";

const read = (file: string) => readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const sources = readdirSync("src", { recursive: true, encoding: "utf8" }).map((f) => `src/${f.replace(/\\/g, "/")}`).filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__"));
const folder = "src/assets/art";

describe("그림 파일", () => {
  it("이름마다 큰 정지 그림과 작은 정지 그림이 있고, 폴더에 남는 파일이 없다", () => {
    const wanted = ART_NAMES.flatMap((name) => [`${name}.webp`, `${name}-s.webp`, ...(ART_MOVES[name] ? [`${name}.avif`] : [])]);
    expect(readdirSync(folder).sort()).toEqual([...wanted].sort());
    expect(Object.keys(ART_STILLS).sort()).toEqual([...ART_NAMES].sort());
  });

  it("큰 그림 12KB, 작은 그림 5.5KB, 움직이는 그림 130KB 를 넘지 않는다", () => {
    for (const name of ART_NAMES) {
      expect(statSync(`${folder}/${name}.webp`).size, name).toBeLessThanOrEqual(12 * 1024);
      expect(statSync(`${folder}/${name}-s.webp`).size, name).toBeLessThanOrEqual(5.5 * 1024);
      if (existsSync(`${folder}/${name}.avif`)) expect(statSync(`${folder}/${name}.avif`).size, name).toBeLessThanOrEqual(130 * 1024);
    }
  });
});

describe("그림 부품", () => {
  it("장식이다 — 화면 읽기 도구에 숨기고, 크기를 적어 자리가 밀리지 않고, 첫 화면의 큰 그림과 다투지 않는다", () => {
    const html = renderToStaticMarkup(createElement(Art, { name: "chip", big: true, auto: true, tap: true, className: "h-14 w-14" }));
    expect(html).toContain('data-art="chip"');
    expect(html).toContain('data-art-auto=""');
    expect(html).toContain('data-art-tap=""');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toMatch(/<img [^>]*alt=""/);
    expect(html).toContain('width="240" height="240"');
    expect(html).toMatch(/fetchPriority="low"/i);
    expect(renderToStaticMarkup(createElement(Art, { name: "chip", lazy: true }))).toMatch(/loading="lazy"[^>]*>|width="128"/);
  });

  it("그림 주소 표는 서버에서 그리는 부품만 읽는다", () => {
    for (const file of sources) {
      const source = read(file);
      if (!/^["']use client["']/m.test(source.slice(0, 400))) continue;
      expect(source, file).not.toMatch(/from "@\/(?:components\/art\/Art|lib\/art\/stills)"/);
    }
    expect(sources.filter((file) => /^import (?!type).*lib\/art\/moves"/m.test(read(file)))).toEqual(["src/lib/motion/art.ts"]);
  });

  it("손가락으로 누르는 그림(tap)은 링크나 단추 안에 두지 않는다", () => {
    for (const file of sources) for (const [, inside] of read(file).matchAll(/<(?:a|Link|button)\b[^>]*>((?:(?!<\/(?:a|Link|button)>)[\s\S])*)<\/(?:a|Link|button)>/g)) {
      expect(/<Art\b[^>]*\btap\b/.test(inside), `${file}: ${inside.slice(0, 80)}`).toBe(false);
    }
  });

  it("광고에서 96px 안쪽이면 움직이지도 눌리지도 않는다", () => {
    const play = read("src/lib/motion/art.ts");
    expect(play).toContain("export const ART_AD_GAP = 96;");
    expect(play).toMatch(/busy\.has\(art\)[^\n]*calm\(\) \|\| byAd\(art\)\) return false;/);
    expect(play).toContain("if (!art || byAd(art)) return;");
    expect(Number(/ART_MS = (\d+)/.exec(play)?.[1])).toBeLessThanOrEqual(5000); // WCAG 2.2.2
  });
});

describe("고르기", () => {
  it("표에 적은 이름은 모두 있는 그림이고, 없는 회사나 직업을 적지 않았다", () => {
    for (const table of Object.values(ART_TABLES)) for (const name of Object.values(table)) expect(isArtName(name), name).toBe(true);
    const ids = new Set(companyRepository.getAll().map((c) => c.id));
    expect(Object.keys(ART_TABLES.COMPANY).filter((id) => !ids.has(id))).toEqual([]);
    const raw = new Set(companyRepository.getAll().map((c) => c.industry));
    expect(Object.keys(ART_TABLES.DETAIL).filter((name) => !raw.has(name))).toEqual([]);
    const jobs = new Set(jobsData.map((job) => job.id));
    expect(Object.keys(ART_TABLES.JOB).filter((id) => !jobs.has(id))).toEqual([]);
  });

  it("모든 회사와 주요 직업에 뜻이 맞는 그림이 있다 — 건물 그림(company)이나 가방으로 떨어지지 않는다", () => {
    expect(companyRepository.getAll().filter((c) => companyArt(c) === "company").map((c) => c.id)).toEqual([]);
    expect(jobsData.filter((job) => !(job.id in ART_TABLES.JOB)).map((job) => job.id)).toEqual([]);
    expect(companyArt({ id: "sk-hynix", industryId: "semiconductor" })).toBe("hbm");
    expect(industryArt("bank")).toBe("bank");
    expect(industryArt(undefined)).toBe("company");
    expect(jobArt("nurse")).toBe("stethoscope");
  });
});
