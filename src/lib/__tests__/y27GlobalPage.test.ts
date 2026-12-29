// 나라별 평균 연봉 쪽(/global) — 네 나라 세후 비교에서 공식 통계 쪽으로 바꿈 (2026-12-26)
// - 광고의 종류·차례·자리는 종전과 같고, 첫 광고 위에는 순위 표만 있다. 새 내용은 모두 마지막 광고 아래다(광고 위 높이는 브라우저로 잰다).
// - 서버가 그린 글에 표·도구의 첫 값·질문이 모두 있어 자바스크립트 없이 읽힌다.
// - 구조화 데이터는 BreadcrumbList·Dataset·FAQPage 셋이고, FAQ 는 화면에 있는 질문 그대로다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/global" }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
// 광고는 이름표로 바꿔 자리와 차례를 본다. PageFooterAds 는 실제 부품 그대로다
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const Stub = () => createElement("ins", { "data-ad": name });
    Stub.displayName = name;
    return Stub;
  };
  return { GuideMidAd: ad("GuideMidAd"), HomeTopAd: ad("HomeTopAd"), InArticleAd: ad("InArticleAd") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("ins", { "data-ad": "Coupang" }) }));

import Page, { metadata } from "@/app/global/page";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { minimumWages, oecdRanking } from "@/data/countryPay";
import { asianCountries, manwon, westernCountries } from "@/lib/global/countryPayView";
import { OVERSEAS_RULES_YEAR } from "@/lib/global/taxEngine";
import { getToolExplainer } from "@/lib/toolExplainers";

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/[\s\u00a0]+/g, " ")
    .trim();

const html = renderToStaticMarkup(createElement(Page));
const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as Record<string, unknown>);
const body = html.replace(/<script\b[\s\S]*?<\/script>/g, "");
const ads = [...body.matchAll(/data-ad="(\w+)"/g)];
const aboveFirst = body.slice(0, ads[0].index);
const between = body.slice(body.indexOf("</ins>", ads[0].index) + 6, body.lastIndexOf("<ins", ads[1].index));
const below = body.slice(ads[ads.length - 1].index);
const text = plain(body);
const tables = (part: string) => [...part.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);
const rowsOf = (table: string) =>
  [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((tr) => [...tr[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => plain(c[1])));

describe("광고", () => {
  it("종류와 차례가 종전과 같다", () => {
    expect(ads.map((m) => m[1])).toEqual(["GuideMidAd", "HomeTopAd", "InArticleAd", "Coupang"]);
    const src = readFileSync("src/app/global/page.tsx", "utf8");
    expect(src).toContain('<PageFooterAds maxWidth="4xl" />');
    // 광고 칸의 폭은 종전 그대로 — PC 에서 12칸 가운데 8칸
    expect(src).toMatch(/lg:grid-cols-12[\s\S]*lg:col-span-4[\s\S]*lg:col-span-8 space-y-6[\s\S]*<GuideMidAd \/>[\s\S]*grid grid-cols-2 sm:grid-cols-4 gap-4/);
  });

  it("첫 광고 위에는 제목, 답, 순위 표와 표의 순서를 바꾸는 단추 둘만 있고, 두 광고 사이는 네 나라 칸뿐이다", () => {
    expect([...aboveFirst.matchAll(/<h[1-6]\b/g)]).toHaveLength(1);
    expect(tables(aboveFirst)).toHaveLength(2);
    expect(aboveFirst).not.toMatch(/<(input|select|details)\b/);
    // 2026-12-27: 순서 단추 둘은 표보다 앞에만 있다 — 광고 가까이에는 누를 것이 없다(표 33줄이 사이에 있다)
    const buttons = [...aboveFirst.matchAll(/<button\b[^>]*aria-pressed="(\w+)"[^>]*>([^<]*)<\/button>/g)];
    expect(buttons.map((m) => [m[2], m[1]])).toEqual([["원화 금액 순", "true"], ["물가 반영 순", "false"]]);
    expect([...aboveFirst.matchAll(/<button\b/g)]).toHaveLength(2);
    expect(buttons[1].index).toBeLessThan(aboveFirst.indexOf("<table"));
    expect(tables(between)).toHaveLength(0);
    expect([...between.matchAll(/<a\b[^>]*href="(#\w+)"/g)].map((m) => m[1])).toEqual(["#usa", "#japan", "#china", "#vietnam"]);
    // 나란히 놓인 네 금액은 세는 사람이 다르다 — 칸마다 누구의 평균인지 적는다
    expect(plain(between)).toBe("미국 시간제 포함 평균 월 828만원 2025년 일본 시간제 포함 평균 월 386만원 2025년 중국 비사영 단위 평균 월 213만원 2025년 베트남 임금 근로자 평균 월 55만원 2026년 1~9월");
  });
});

describe("첫 화면", () => {
  it("첫 문장이 한국의 자리를 답하고, 물가를 맞춘 순위를 함께 적는다", () => {
    expect(plain(aboveFirst)).toContain(
      "나라별 평균 연봉 순위 한국의 평균 연봉은 5,392만원(2025년)으로 OECD 33개국 가운데 22위입니다. 가장 높은 스위스는 1억 6,875만원, 미국은 1억 2,370만원, 일본은 4,931만원입니다. 물가를 맞춰 비교하면 한국은 17위입니다.",
    );
  });

  it("표 바로 아래에 무엇을 센 금액이고 어느 환율인지 적는다", () => {
    expect(plain(aboveFirst)).toContain("OECD가 전일제로 바꿔 계산한 세전 금액, 2025년 평균 환율(1달러 1,422원). 물가 반영은 물건값 차이를 맞춘 순위입니다.");
  });

  it("순위 표에 33개국이 원화 순서로 있고, 칸마다 금액과 두 순위가 있다", () => {
    const rows = tables(aboveFirst).flatMap((t) => rowsOf(t).slice(1));
    expect(rows).toHaveLength(33);
    rows.forEach((cells, i) => {
      const r = oecdRanking[i];
      expect(cells).toEqual([String(i + 1), r.name, manwon(r.won).replace(/원$/, ""), manwon(r.won / 12).replace(/원$/, ""), `${r.rankPpp}위`]);
    });
  });
});

describe("마지막 광고 아래", () => {
  it("많이 찾는 말이 제목으로 있다", () => {
    const heads = [...below.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => plain(m[1]));
    expect(heads).toEqual([
      "미국 평균 연봉과 월급", "일본 평균 연봉과 월급", "중국 평균 연봉과 월급", "베트남 평균 월급과 연봉", "다른 나라 평균 월급", "나라별 최저임금 2027",
      "미국·일본·싱가포르 연봉 실수령액", "나라별 연봉 자주 묻는 질문", "환율과 계산 방법",
    ]);
  });

  it("네 나라의 첫 문장에 금액과 해가 있다", () => {
    for (const sentence of [
      "미국 직장인의 평균 연봉은 6만 9,862달러(2025년), 약 9,936만원입니다. 한 달로는 828만원입니다.",
      "일본 직장인의 평균 연봉은 486만 6,000엔(2025년), 약 4,627만원입니다. 한 달로는 386만원입니다.",
      "비사영 단위는 한 해 12만 9,441위안, 약 2,560만원(한 달 213만원)입니다. 사영기업은 7만 1,590위안, 약 1,416만원(한 달 118만원)입니다. 2025년 세전 금액입니다.",
      "베트남에서 임금을 받는 사람의 평균 월급은 1,010만 동(2026년 1~9월), 약 55만원입니다. 1년이면 664만원입니다. 도시는 1,120만 동으로 61만원, 농촌은 920만 동으로 50만원입니다.",
    ]) expect(plain(below)).toContain(sentence);
  });

  it("다른 나라 15곳과 최저임금 27줄이 모두 있고, 출처로 간다", () => {
    for (const { code, name, average, median } of [...asianCountries, ...westernCountries]) {
      const block = below.slice(below.indexOf(`id="${code.toLowerCase()}"`));
      const own = block.slice(0, block.indexOf("</tbody>"));
      expect(plain(own), name).toContain(name);
      for (const row of [average, median]) if (row) expect(own.replace(/&amp;/g, "&"), `${name} ${row.label}`).toContain(`href="${row.source.url}"`);
    }
    for (const r of minimumWages) {
      expect(plain(below), r.place).toContain(r.place);
      expect(below.replace(/&amp;/g, "&"), r.place).toContain(`href="${r.source.url}"`);
    }
  });

  it("도구의 첫 값(6,000만원)이 서버 글에 있고, 기준이 되는 해를 적는다", () => {
    expect(plain(below)).toContain("6,000만원을 네 나라에서 각각 받았을 때입니다.");
    expect(plain(below)).toMatch(/일본 도쿄, 40세 미만 한 달 385만원 1년에 4,621만원, 연봉의 77\.0%가 남습니다\./);
    expect(plain(below)).toMatch(/싱가포르 외국인 취업자 한 달 487만원 1년에 5,839만원, 연봉의 97\.3%가 남습니다\. 세금 161만원, 사회보험료 없음/);
    if (CURRENT_RATES_YEAR === 2026) {
      expect(plain(below)).toContain("한국 1인 가구 한 달 414만원 1년에 4,969만원, 연봉의 82.8%가 남습니다.");
      expect(plain(below)).toContain("모두 2026년 기준이고");
    } else {
      expect(plain(below)).toContain(`한국은 ${CURRENT_RATES_YEAR}년, 나머지는 ${OVERSEAS_RULES_YEAR}년 기준이고`);
    }
    expect(plain(below)).toContain(`한국: ${CURRENT_RATES_YEAR}년 기준으로 연간 소득세를 추정하고`);
    expect(plain(below)).toContain("연봉 계산기 결과와는 조금 다를 수 있습니다");
    // 계산 방법은 이 쪽이 출처와 함께 적는다 — 도구 설명 글(toolExplainers)에는 두지 않는다
    expect(getToolExplainer("/global")).toBeNull();
  });
});

describe("글", () => {
  it("빈 값이나 깨진 숫자, 글꼴에 없는 통화 기호가 없다", () => {
    expect(text).not.toMatch(/NaN|undefined|null|Infinity|\[object/);
    expect(text).not.toMatch(/[$¥€£₩฿₫₱₹₽]/);
    expect(text).not.toMatch(/\d{5,}/); // 쉼표 없는 다섯 자리 숫자
  });

  it("보도로만 확인한 숫자 옆에 '보도'가 있다", () => {
    for (const near of ["342만 루피아", "24.73프랑", "455만 9,287루피아", "2만 9,310페소", "591만 루피아", "2,000링깃"]) {
      const at = text.indexOf(near);
      expect(at, near).toBeGreaterThan(-1);
      expect(text.slice(Math.max(0, at - 200), at + 260), near).toContain("보도");
    }
  });

  // 486만 6,000엔의 세후(2025년 환율)와 500만 엔의 세후(2026년 환율)가 한 쪽에 있어, 해를 적지 않으면 더 버는 쪽이 덜 받는 것처럼 보인다
  it("세후를 원화로 바꾼 곳마다 어느 해 환율인지 적는다", () => {
    expect(text).toContain("세후는 한 달 약 303만원입니다(2026년 규정과 2025년 평균 환율로 이 사이트가 계산).");
    expect(text).toMatch(/500만 엔은 1년에 약 394만 엔\(한 달 296만원\), 1,000만 엔은 약 727만 엔\(한 달 547만원\)이 남습니다\.[^?]*원화는 2026년 평균 환율입니다\./);
    expect(text).toMatch(/1년에 약 7만 3,000달러, 한 달 약 871만원이 남습니다\.[^?]*원화는 2026년 평균 환율입니다\./);
  });

  it("쪽 안의 바로가기는 모두 있는 자리로 가고, 바깥 주소는 새 창으로 연다", () => {
    const ids = new Set([...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    expect(ids.size).toBe([...body.matchAll(/\sid="([^"]+)"/g)].length);
    const hashes = [...body.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(hashes).size).toBeGreaterThan(20);
    for (const hash of hashes) expect(ids.has(hash), hash).toBe(true);
    for (const [tag] of body.matchAll(/<a\b[^>]*href="https?:[^>]*>/g)) expect(tag).toMatch(/target="_blank" rel="noopener noreferrer"/);
    expect(body).not.toMatch(/href="https?:\/\/[^"]*naver\./);
  });
});

describe("검색에 나오는 글", () => {
  const title = (metadata.title as { absolute: string }).absolute.replace(/ \| 머니샐러리$/, "");
  const description = metadata.description as string;

  it("제목은 34자, 설명은 126자 안이고 한국의 순위를 답한다", () => {
    expect(title).toBe("나라별 평균 연봉 순위: 한국 22위, 미국·일본·중국·베트남");
    expect(title.length).toBeLessThanOrEqual(34);
    expect(description.length).toBeLessThanOrEqual(126);
    expect(description).toContain("한국 5,392만원(22위), 미국 1억 2,370만원, 일본 4,931만원");
  });

  it("다른 쪽이 같은 제목이나 설명을 쓰지 않는다", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const file = join(dir, name).replace(/\\/g, "/");
        if (statSync(file).isDirectory()) {
          if (!/\/(__tests__|global|node_modules)$/.test(file)) walk(file);
        } else if (/\.tsx?$/.test(name)) files.push(file);
      }
    };
    walk("src/app");
    walk("src/lib");
    walk("src/data");
    walk("src/config");
    const used = files.filter((file) => /나라별 평균 연봉 순위:|OECD 33개국의 2025년 평균 연봉/.test(readFileSync(file, "utf8")));
    expect(used).toEqual([]);
  });

  it("구조화 데이터는 셋이고, 질문과 답은 화면 글 그대로다", () => {
    expect(scripts.map((s) => s["@type"])).toEqual(["BreadcrumbList", "Dataset", "FAQPage"]);
    const dataset = scripts[1] as { temporalCoverage: string; isBasedOn: string; url: string; variableMeasured: string[] };
    expect(dataset.temporalCoverage).toBe("2025");
    expect(dataset.isBasedOn).toContain("sdmx.oecd.org");
    expect(dataset.url).toBe("https://www.moneysalary.com/global");
    const faq = (scripts[2] as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }).mainEntity;
    expect(faq.length).toBeGreaterThanOrEqual(8);
    for (const q of faq) {
      expect(text).toContain(q.name);
      expect(text).toContain(q.acceptedAnswer.text);
    }
  });
});
