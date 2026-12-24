// 직업별 급여 안내(/job/[slug] 마지막 광고 아래)의 자료 규칙 — src/data/jobPay
import { existsSync, readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import JobPayGuide, { jobPayMonthlyNet } from "@/components/JobPayGuide";
import { jobPayGuides, type JobPayGuide as Guide } from "@/data/jobPay";
import { jobsData } from "@/data/jobsData";
import { getAllSlugs } from "@/lib/simpleCalculators";
import { guideCards } from "@/lib/guidesMeta.generated";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { isStaticSalaryAmount } from "@/lib/salaryStaticParams";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

const guides = [...jobPayGuides.entries()];
const words = (guide: Guide) => [guide.lead, ...guide.blocks.flatMap((b) => [b.title, ...(b.text ?? []), ...(b.rows ?? []).flat()])];

function routeExists(href: string): boolean {
  const path = href.split("#")[0].split("?")[0];
  const salary = /^\/salary\/(\d+)$/.exec(path);
  if (salary) return isStaticSalaryAmount(Number(salary[1]));
  const guide = /^\/guides\/([^/]+)$/.exec(path);
  if (guide) return guideCards.some((g) => g.slug === guide[1]);
  const calc = /^\/calc\/([^/]+)$/.exec(path);
  if (calc && getAllSlugs().includes(calc[1])) return true;
  const company = /^\/salary-db\/([^/]+)$/.exec(path);
  if (company && companyRepository.getAll().some((c) => c.id === company[1])) return true;
  const job = /^\/job\/([^/]+)$/.exec(path);
  if (job) return jobsData.some((j) => j.id === job[1]);
  return existsSync(`src/app${path}/page.tsx`);
}

describe("직업별 급여 안내", () => {
  it("실재하는 직업에만 있고 양과 모양이 고르다", () => {
    for (const [id, guide] of guides) {
      expect(jobsData.some((job) => job.id === id), id).toBe(true);
      expect(guide.checkedOn, id).toMatch(/^202[67]-\d{2}-\d{2}$/);
      expect(guide.lead.length, `${id} lead`).toBeGreaterThanOrEqual(60);
      expect(guide.lead.length, `${id} lead`).toBeLessThanOrEqual(240);
      expect(guide.blocks.length, id).toBeGreaterThanOrEqual(3);
      expect(guide.blocks.length, id).toBeLessThanOrEqual(5);
      for (const block of guide.blocks) expect((block.text?.length ?? 0) + (block.rows?.length ?? 0), `${id} ${block.title}`).toBeGreaterThan(0);
      const total = words(guide).join("").length;
      expect(total, `${id} 글자 수`).toBeGreaterThanOrEqual(450);
      expect(total, `${id} 글자 수`).toBeLessThanOrEqual(1500);
      expect(words(guide).filter((w) => /\d/.test(w)).length, `${id} 숫자가 있는 글`).toBeGreaterThanOrEqual(3);
    }
  });

  it("새해에 틀려지는 말과 부풀린 말이 없다", () => {
    for (const [id, guide] of guides)
      for (const word of words(guide)) expect(word, id).not.toMatch(/올해|내년|작년|지난해|이번 달|다음 달|조만간|완벽|꿀팁|최고의|무조건|추정/);
  });

  it("공식 자료 두 곳 이상을 https 로 적고 블로그·위키·채용 후기는 쓰지 않는다", () => {
    for (const [id, guide] of guides) {
      expect(guide.sources.length, id).toBeGreaterThanOrEqual(2);
      expect(new Set(guide.sources.map((s) => s.url)).size, id).toBe(guide.sources.length);
      for (const source of guide.sources) {
        expect(source.url, id).toMatch(/^https:\/\//);
        expect(new URL(source.url).hostname, id).not.toMatch(/blog|tistory|brunch|namu\.wiki|wikipedia|jobkorea|saramin|jobplanet|teamblind|cafe\./);
      }
    }
  });

  it("사이트 안 링크는 모두 실재한다", () => {
    for (const [id, guide] of guides) {
      expect(guide.links.length, id).toBeGreaterThanOrEqual(1);
      expect(guide.links.length, id).toBeLessThanOrEqual(3);
      for (const link of guide.links) expect(routeExists(link.href), `${id} → ${link.href}`).toBe(true);
    }
  });

  it("두 직업에 같은 문장이 없다", () => {
    const seen = new Map<string, string>();
    for (const [id, guide] of guides)
      for (const sentence of words(guide).flatMap((w) => w.split(/(?<=[.?!])\s+/)).filter((s) => s.length >= 18)) {
        expect(seen.get(sentence), `${id}: ${sentence}`).toBeUndefined();
        seen.set(sentence, id);
      }
  });

  it("세후 월급은 사이트 계산식으로 채운다", () => {
    expect(jobPayMonthlyNet(5000)).toBeGreaterThan(340);
    expect(jobPayMonthlyNet(5000)).toBeLessThan(380);
    for (const [id, guide] of guides) {
      const html = renderToStaticMarkup(createElement(JobPayGuide, { jobId: id, jobName: "직업" }));
      for (const example of guide.netExamples ?? []) {
        expect(example.annualManwon, id).toBeGreaterThanOrEqual(2000);
        expect(example.annualManwon, id).toBeLessThanOrEqual(50000);
        expect(html, id).toContain(`월 약 ${jobPayMonthlyNet(example.annualManwon).toLocaleString("ko-KR")}만원`);
      }
    }
  });

  it("마지막 광고 아래에만 그린다", () => {
    const page = readFileSync("src/app/job/[slug]/page.tsx", "utf8");
    expect(page.indexOf("<JobPayGuide")).toBeGreaterThan(page.lastIndexOf("<MultiplexAd"));
    expect(page.match(/<JobPayGuide/g)).toHaveLength(1);
  });
});
