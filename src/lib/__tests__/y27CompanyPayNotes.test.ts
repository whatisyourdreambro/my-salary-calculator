// 회사별 급여 사실(회사 상세 본문)의 자료 규칙 — src/data/companyPay
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CompanyNarrative from "@/components/CompanyNarrative";
import { companyPayNotes } from "@/data/companyPay";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const entries = [...companyPayNotes.entries()];
const companies = new Map(companyRepository.getAll().map((company) => [company.id, company]));

describe("회사별 급여 사실", () => {
  it("실재하는 회사에만 있고 길이를 지킨다 (위아래 광고 사이라 520자 이하)", () => {
    for (const [id, notes] of entries) {
      expect(companies.has(id), id).toBe(true);
      expect(notes.checkedOn, id).toMatch(/^202[67]-\d{2}-\d{2}$/);
      expect(notes.points.length, id).toBeGreaterThanOrEqual(3);
      expect(notes.points.length, id).toBeLessThanOrEqual(5);
      const total = notes.points.reduce((n, p) => n + p.title.length + p.text.length, 0);
      expect(total, `${id} 글자 수`).toBeGreaterThanOrEqual(180);
      expect(total, `${id} 글자 수`).toBeLessThanOrEqual(520);
      for (const point of notes.points) {
        expect(point.title.length, `${id} ${point.title}`).toBeLessThanOrEqual(26);
        expect(point.text, `${id} ${point.title}: 숫자`).toMatch(/\d/);
      }
      expect(notes.sources.map((s) => s.label).join("").length, `${id} 출처 길이`).toBeLessThanOrEqual(150);
    }
  });

  it("새해에 틀려지는 말, 추정, 부풀린 말, 사내 자료 표현이 없다", () => {
    for (const [id, notes] of entries)
      for (const point of notes.points)
        expect(`${point.title} ${point.text}`, id).not.toMatch(/올해|내년|작년|지난해|이번 달|다음 달|조만간|추정|최고의|완벽|꿀팁|블라인드|사내 공지|내부 자료|관계자에 따르면/);
  });

  it("직접 연 자료 두 곳 이상을 https 로 적고 블로그·위키·채용 후기는 쓰지 않는다", () => {
    for (const [id, notes] of entries) {
      expect(notes.sources.length, id).toBeGreaterThanOrEqual(2);
      expect(notes.sources.length, id).toBeLessThanOrEqual(5);
      expect(new Set(notes.sources.map((s) => s.url)).size, id).toBe(notes.sources.length);
      for (const source of notes.sources) {
        expect(source.url, id).toMatch(/^https:\/\//);
        expect(new URL(source.url).hostname, id).not.toMatch(/blog|tistory|brunch|namu\.wiki|wikipedia|jobkorea|saramin|jobplanet|teamblind|catch\.co|incruit|cafe\./);
      }
    }
  });

  it("두 회사에 같은 문장이 없다", () => {
    const seen = new Map<string, string>();
    for (const [id, notes] of entries)
      for (const sentence of notes.points.flatMap((p) => p.text.split(/(?<=[.?!])\s+/)).filter((s) => s.length >= 18)) {
        expect(seen.get(sentence), `${id}: ${sentence}`).toBeUndefined();
        seen.set(sentence, id);
      }
  });

  it("본문에 그려지고, 자료가 없는 회사에는 소제목도 없다", () => {
    for (const company of companies.values()) {
      const html = renderToStaticMarkup(createElement(CompanyNarrative, { company }));
      expect(html.includes("보도와 공시로 확인한 것"), company.id).toBe(companyPayNotes.has(company.id));
    }
  });
});
