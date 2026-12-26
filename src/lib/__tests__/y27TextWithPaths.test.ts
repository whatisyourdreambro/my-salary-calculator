// 간이 계산기 설명·FAQ·유의사항의 '(/calc/…)' 경로를 링크로 바꾸는 TextWithPaths (2026-12-25)
// 화면 글자는 원문에서 "(주소)" 만 뺀 것이어야 하고(광고 위 높이가 늘지 않는다), 링크가 되는 경로는 모두 실제 페이지여야 한다.
import { createElement } from "react";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import TextWithPaths, { withoutPaths } from "@/components/TextWithPaths";
import { allCalculators, getAllSlugs } from "@/lib/simpleCalculators";
import { PEER_AGES } from "@/data/officialWageCurve.generated";
import { NET_WORTH_SURVEY_LABEL, netWorthForAge } from "@/data/netWorthData";

const render = (text: string) => renderToStaticMarkup(createElement(TextWithPaths, { text }));
const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

describe("TextWithPaths", () => {
  const texts = allCalculators.flatMap((c) => [c.explanation, c.details, ...(c.faqs ?? []).map((f) => f.a), ...(c.caveats ?? [])]
    .filter((t): t is string => Boolean(t)).map((text) => ({ slug: c.slug, text })));

  it("이름에 링크를 걸고 '(주소)' 만 뺀다 — 나머지 글자는 그대로", () => {
    const html = render("자세한 값은 계산기(/tools/loan)와 (원/월) 표를 보세요.");
    expect(html).toContain('href="/tools/loan"');
    expect(html).toContain(">계산기</a>와 (원/월) 표를");
    expect(render("이득인지는 두 대출 통합 상환 비교 계산기(/calc/debt-consolidation-payment)로 보세요.")).toContain(">두 대출 통합 상환 비교 계산기</a>로 보세요.");
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(render("경로 없음")).toBe("경로 없음");
    const plain = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&");
    for (const { slug, text } of texts) {
      expect(plain(render(text)), slug).toBe(withoutPaths(text));
      expect(plain(render(text)), slug).not.toMatch(/\(\/[a-z]/);
    }
  });

  it("링크가 되는 경로는 모두 있는 페이지다", () => {
    const calcSlugs = new Set(getAllSlugs());
    const missing: string[] = [];
    const self: string[] = [];
    let links = 0;
    for (const { slug, text } of texts) {
      for (const [, href] of render(text).matchAll(/href="([^"]+)"/g)) {
        links += 1;
        const isCalc = href.startsWith("/calc/") && calcSlugs.has(href.slice("/calc/".length));
        if (href === `/calc/${slug}`) self.push(slug);
        if (!isCalc && !existsSync(`src/app${href}/page.tsx`)) missing.push(`${slug}: ${href}`);
      }
    }
    expect(links).toBeGreaterThan(100);
    expect(missing).toEqual([]);
    expect(self).toEqual([]);
  });
});

describe("2026-12-25 화면 문구·값", () => {
  it("연령대 순자산은 2026년 가계금융복지조사 값이다", () => {
    expect(NET_WORTH_SURVEY_LABEL).toContain("2026년 가계금융복지조사");
    expect(PEER_AGES.map(([label]) => netWorthForAge(label)?.avgManwon)).toEqual([22793, 22793, 22793, 22793, 52020, 52020, 58848, 58848, 55833, 55833]);
    expect(netWorthForAge("없는 연령대")).toBeNull();
  });

  it("퇴직금 화면의 IRP 감면 문구는 수령 연차별 30·40·50% 를 모두 말한다", () => {
    expect(read("src/components/SeveranceCalculator.tsx")).toContain("10년 차까지 30%, 11~20년 차는 40%, 21년 차부터는 50% 줄어듭니다.");
  });

  it("당직 추첨기: 광고를 감싼 결과 상자는 투명·이동 상태로 시작하지 않고, 인앱 브라우저에서는 저장 대신 미리보기를 연다", () => {
    const src = read("src/components/WeekendDutyGame.tsx");
    const result = src.slice(src.indexOf("{/* Step 4: Result */}"));
    expect(result.indexOf("<motion.div initial={false} animate={{ opacity: 1, y: 0 }}>")).toBeGreaterThan(0);
    expect(result.indexOf("<motion.div initial={false}")).toBeLessThan(result.indexOf("<InArticleAd />"));
    expect(src).toContain("isImageDownloadRestricted(navigator.userAgent)");
    expect(src).toContain("openPreviewRequest={previewRequest}");
    // 다시 시작하면 요청 횟수도 0 — 아니면 다음 결과에서 미리보기가 저절로 열린다
    expect(src.slice(src.indexOf("const resetAll"), src.indexOf("return (", src.indexOf("const resetAll")))).toContain("setPreviewRequest(0);");
  });
});
