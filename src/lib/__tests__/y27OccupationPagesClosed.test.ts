// 새 주소인 직업 111쪽의 문이 닫혀 있는 동안(src/config/newPages.ts) — 주소·사이트맵·검색·링크 어디에도 나오지 않고,
// /job 의 직업별 연봉 순위 461줄만 보인다. 문을 열면 이 시험은 건너뛴다.
import { execFileSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", async (original) => ({ ...(await original<typeof import("next/navigation")>()), notFound: () => { throw new Error("NOT_FOUND"); } }));

import JobPage, { generateStaticParams } from "@/app/job/[slug]/page";
import JobIndexPage from "@/app/job/page";
import { OCCUPATION_PAGES_LIVE } from "@/config/newPages";
import { jobsData } from "@/data/jobsData";
import { allOccupationPages, occupationPages, occupations } from "@/data/occupations";
import { searchEntries } from "@/lib/searchIndex";

describe.skipIf(OCCUPATION_PAGES_LIVE)("직업 111쪽의 문이 닫혀 있는 동안", () => {
  const closed = new Set(allOccupationPages.map((page) => page.slug));
  const newLinks = (html: string) => [...html.matchAll(/href="\/job\/([a-z0-9-]+)"/g)].map((m) => m[1]).filter((slug) => closed.has(slug));

  it("주소와 사이트맵에 없고, 주소를 직접 열면 없는 쪽이다", async () => {
    expect(closed.size).toBe(111);
    expect(occupationPages).toEqual([]);
    expect((await generateStaticParams()).map((p) => p.slug).sort()).toEqual(jobsData.map((job) => job.id).sort());
    const fixture = "const {default:sitemap}=require('./src/app/sitemap.ts');console.log(JSON.stringify(sitemap().map(e=>new URL(e.url).pathname).filter(p=>p.startsWith('/job/'))))";
    const listed = JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "-e", fixture], { cwd: process.cwd(), encoding: "utf8", timeout: 30_000, maxBuffer: 1024 * 1024 })) as string[];
    expect(listed).toHaveLength(jobsData.length);
    expect(listed.filter((path) => closed.has(path.slice(5)))).toEqual([]);
    await expect(JobPage({ params: Promise.resolve({ slug: "bus-driver" }) })).rejects.toThrow(/NOT_FOUND|NEXT_REDIRECT/); // 없는 주소와 똑같이 다룬다(/job 으로)
  }, 60_000);

  it("검색과 다른 쪽의 링크에도 나오지 않는다", async () => {
    for (const page of allOccupationPages) for (const entry of searchEntries(`${page.searchName} 연봉`, 5)) expect(entry.href, page.searchName).not.toBe(`/job/${page.slug}`);
    for (const job of jobsData) expect(newLinks(renderToStaticMarkup(await JobPage({ params: Promise.resolve({ slug: job.id }) }))), job.id).toEqual([]);
  }, 60_000);

  it("/job 의 순위표 461줄은 그대로 보이고, 있는 직업 쪽으로만 잇는다", () => {
    const html = renderToStaticMarkup(createElement(JobIndexPage));
    expect(occupations).toHaveLength(461);
    for (const occupation of occupations) expect(html, occupation.name).toContain(occupation.name.replace(/&/g, "&amp;"));
    expect(newLinks(html)).toEqual([]);
    expect(html).not.toMatch(/NaN|undefined/);
  });
});
