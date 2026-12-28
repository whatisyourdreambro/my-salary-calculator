// 근로장려금 글(earned-income-credit-2026) — 2026-12-27 '2027년 신청기간·지급일·조건'으로 새로 씀.
//
// 지키는 것
//  1) 날짜: 3월·5월·9월 신청과 지급, 9월은 추석(15일) 때문에 17일까지, 기한 후 신청 11월 30일, 지난 지급일.
//  2) 답과 예외가 함께 있다(12월에 안 나온 까닭, 재산을 세는 법, 3.3%, 환수, 서류).
//  3) 계산기 쪽과 같은 물음에 같은 말로 답하지 않는다. 금액은 계산기로 보낸다.
//  4) 제목·설명의 길이, 카드에 넣지 않을 말, 출처, 글꼴, 사이트 검색.
import { describe, expect, it } from "vitest";
import { EARNED_INCOME_CREDIT_FAQ } from "@/app/earned-income-credit/faq";
import koreanSubsets from "@/app/fonts/korean-subsets.json";
import { extractGuideFaqs } from "@/lib/guideFaq";
import { getGuideContentDate } from "@/lib/guideContentRevisions";
import { GUIDE_EITC_DAY } from "@/lib/guideContentRevisions.season2027";
import { getGuidePrimaryCalculator } from "@/lib/guidePrimaryCalculator";
import { koGuides } from "@/lib/guidesContent";
import { guideCards } from "@/lib/guidesMeta.generated";
import { guideSupplements } from "@/lib/guides/supplements";
import { EITC_RULES } from "@/lib/eitc";
import { HOLIDAYS } from "@/lib/koreanHolidays";
import { searchEntries } from "@/lib/searchIndex";
import urlLedger from "../../../scripts/url-ledger.snapshot.json";

const SLUG = "earned-income-credit-2026";
const guide = koGuides.find((g) => g.slug === SLUG)!;
const below = guideSupplements[SLUG];
const full = `${guide.content}\n${below}`;
/** 글줄 안의 태그는 띄어쓰기 없이, 나머지 태그는 빈칸으로 */
const plain = (html: string) => html.replace(/<\/?(?:strong|a|em)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const text = plain(full);
const chars = (s: string) => [...s].length;
const rowsOf = (html: string) => [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map(([, cell]) => plain(cell)));

describe("1) 날짜", () => {
  it("신청과 지급 표 — 3월, 5월, 늦은 신청, 9월", () => {
    expect(rowsOf(guide.content)).toEqual([
      ["신청", "할 수 있는 사람", "받는 때"],
      ["3월 1~15일", "월급·일당만 받은 사람", "6월"],
      ["5월 1~31일", "모두 (3.3%, 자영업 포함)", "8월 말~9월"],
      ["6월 1일~11월 30일", "5월까지 놓친 사람", "4개월 안에 95%"],
      ["9월 1~17일", "월급·일당만 받은 사람", "12월에 35%"],
    ]);
    expect(text).toContain("2026년에는 6월 25일, 8월 27일, 12월 17일에 들어왔습니다. 9월은 15일이 추석이라 17일까지로 늘어납니다");
    // 9월을 놓친 사람의 답이 첫 문단에 있다(국세청 2026-09-01: 하반기 신청이나 정기 신청, 산정액의 100%)
    expect(guide.content.slice(0, guide.content.indexOf("<h2>"))).toContain("3월과 5월은 2026년에 번 돈, 9월은 2027년에 번 돈으로 셈합니다. 2026년 9월에 신청했으면 3월과 5월은 안 해도 되고, 놓쳤으면 둘 중 한 번만 하면 한 해치를 다 받습니다.");
  });

  it("마감일이 공휴일이면 다음 날이다(국세기본법 제5조) — 3월 15일·5월 31일·11월 30일은 평일, 9월 15일부터는 추석 연휴라 17일", () => {
    const holidays = new Set(HOLIDAYS[2027].map((h) => h.date));
    const open = (iso: string) => {
      const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
      return day !== 0 && day !== 6 && !holidays.has(iso);
    };
    for (const iso of ["2027-03-15", "2027-05-31", "2027-11-30"]) expect(open(iso), iso).toBe(true);
    expect(["2027-09-15", "2027-09-16", "2027-09-17"].map(open)).toEqual([false, false, true]);
  });

  it("기한 후 신청의 지급일은 국세청이 알린 날(2027년 1월 15일 금요일)이고 '예정'이다", () => {
    expect(new Date(Date.UTC(2027, 0, 15)).getUTCDay()).toBe(5);
    expect(text).toContain("2026년 11월에 신청한 사람의 지급 예정일은 2027년 1월 15일(금)입니다. 2025년 소득분 신청은 2026년 12월 1일에 끝났습니다");
  });
});

describe("2) 답과 예외", () => {
  it("조건은 두 해의 소득 기준을 함께 적고(9월 신청은 2027년 소득), 금액은 계산기로 보낸다", () => {
    const limits = (year: 2026 | 2027) => (["single", "one-earner", "dual-earner"] as const).map((h) => EITC_RULES[year][h].maxIncome.toLocaleString("en-US"));
    const [a, b] = [limits(2026), limits(2027)];
    expect(text).toContain(`2026년 소득이 단독 ${a[0]}만원, 홑벌이 ${a[1]}만원, 맞벌이 ${a[2]}만원 미만이고, 6월 1일의 가구 재산이 2억 4천만원 미만이면 됩니다. 2027년 소득은 ${b[0]}만, ${b[1]}만, ${b[2]}만원 미만입니다`);
    expect(guide.content).toContain('<a href="/earned-income-credit">근로장려금 계산기</a>');
    expect(getGuidePrimaryCalculator(guide)).toEqual({ name: "근로장려금 계산기", href: "/earned-income-credit" });
  });

  it("12월에 안 나온 까닭, 재산을 세는 법, 3.3%와 자영업, 환수, 자동신청", () => {
    for (const s of [
      "다시 신청하지 않아도 됩니다. 국세청이 6월에 2026년 소득과 재산으로 다시 심사합니다",
      "35%가 15만원보다 적을 때: 6월에 한 해치를 한꺼번에 줍니다",
      "2025년 소득이나 재산이 기준을 넘을 때: 12월에는 2025년 것을, 6월에는 2026년 것을 봅니다",
      "3.3%를 떼고 받았으면 사업자등록이 없어도 됩니다",
      "가게를 하면 2026년 12월 31일까지 사업자등록이 되어 있어야 합니다",
      "안내문을 받은 사람이 신청할 때 동의하고, 장려금을 받으면 기간이 2년 늘어납니다",
      "그해 자녀장려금에서 먼저 빼고, 남으면 다음 10년 동안 받을 장려금에서 뺍니다",
      "고의나 큰 잘못이면 2년, 속였으면 5년 동안 받지 못하고, 돌려줄 돈에 하루 0.022%가 붙습니다",
      "장려금은 한 해 250만원까지 압류할 수 없습니다",
      "전화(ARS)는 안내문을 받은 사람만 쓸 수 있습니다",
      "2026년에 일해서 번 돈이 없다: 연금이나 이자만 있으면 안 됩니다",
      "월급이 평균 500만원 이상이다: 2026년 12월 31일에 회사에 다니고 있던 사람과 그 배우자",
      "한국 국적이 없다: 한국인과 혼인했거나 한국 국적인 부양자녀가 있으면 됩니다",
      "대출은 빼지 않습니다",
    ]) expect(text, s).toContain(s);
    const assets = rowsOf(below);
    for (const row of [
      ["전세나 월세로 사는 집", "기준시가의 55%와 실제 보증금 중 적은 금액"],
      ["부모나 자녀가 가진 집에 따로 살 때", "기준시가의 100%"],
      ["예금, 적금", "6월 1일 잔액. 보통예금은 3월 2일~6월 1일 평균"],
      ["승용차", "시가표준액. 영업용, 트럭, 오토바이는 제외"],
    ]) expect(assets).toContainEqual(row);
  });

  it("놓쳤을 때 — 9월과 3월은 다음 차례에 100%, 5월은 11월 30일까지 95%. 검색 제목의 '놓쳤을 때'에 답하는 소제목이 있다", () => {
    expect(guide.metaTitle).toContain("놓쳤을 때");
    const section = below.slice(below.indexOf("<h2>신청을 놓쳤을 때</h2>"));
    expect(below).toContain("<h2>신청을 놓쳤을 때</h2>");
    expect(rowsOf(section.slice(0, section.indexOf("</table>")))).toEqual([
      ["놓친 신청", "다음에 할 때", "받는 몫"],
      ["9월 반기 신청", "이듬해 3월이나 5월", "100%"],
      ["3월 반기 신청", "5월", "100%"],
      ["5월 정기 신청", "6월 1일~11월 30일", "95%"],
    ]);
    expect(text).toContain("반기 신청에는 늦은 신청이 따로 없어서 다음 차례에 합니다. 5월을 놓쳤으면 홈택스의 '근로·자녀장려금 정기신청'으로 들어가 신청합니다");
  });

  it("자녀장려금 — 조건, 금액, 언제 신청하고 받나(제100조의28~제100조의31). 18세 미만은 그해에 하루라도 18세 미만이면 된다", () => {
    for (const s of [
      "18세 미만 자녀가 있고 부부 소득 7,000만원, 가구 재산 2억 4천만원 미만이면 자녀 한 명에 50만~100만원입니다. 재산이 1억 7천만원 이상이면 절반입니다",
      "2026년 소득은 2008년 1월 2일부터 태어났고 연 소득금액이 100만원 이하인 자녀를 셉니다",
      "근로장려금을 3월이나 9월에 신청했으면: 6월에 함께 나옵니다. 12월에는 근로장려금만 나옵니다",
      "소득이 많아 근로장려금은 안 되면: 5월에 신청하고 8월 말~9월에 받습니다",
      "5월을 놓쳤으면: 11월 30일까지 신청하고 95%를 받습니다",
    ]) expect(text, s).toContain(s);
    // 2008-01-02 에 태어나면 2026-01-01 에는 아직 18세가 아니고, 2008-01-01 에 태어나면 그해 내내 18세다
    const age = (birth: string, on: string) => Number(on.slice(0, 4)) - Number(birth.slice(0, 4)) - (on.slice(5) < birth.slice(5) ? 1 : 0);
    expect([age("2008-01-02", "2026-01-01"), age("2008-01-01", "2026-01-01")]).toEqual([17, 18]);
  });

  it("2027년에 받는 사업소득은 대부분 2.2%를 떼고, 나이 제한은 부모의 부양자녀뿐이다", () => {
    for (const s of ["2027년에 받는 돈은 대부분 2.2%를 떼지만 신청하는 때는 같습니다", "18세 미만이고 부모의 부양자녀다: 부모가 신청합니다. 다른 나이 제한은 없습니다", "대학생도 신청할 수 있나요? — 됩니다. 알바로 번 돈이 있으면 학생인지는 보지 않습니다"]) expect(text, s).toContain(s);
  });

  it("적게 나오는 이유 — 절반, 95%, 밀린 국세 30%, 12월에 받은 35%", () => {
    for (const s of ["가구 재산이 1억 7천만원 이상: 절반", "6월 1일부터 신청: 95%", "밀린 국세: 장려금의 30%까지 공제", "12월에 35%를 받음: 6월에 나머지"]) expect(text, s).toContain(s);
  });
});

describe("3) 계산기 쪽과 나눠 맡는다", () => {
  it("글의 문장이 계산기 쪽 접힌 답과 겹치지 않고, 산정표·가구별 금액·오르는 기준은 글에 없다", () => {
    const sentences = (s: string) => s.split(/(?<=[.?])\s+/).map((x) => x.replace(/\s+/g, "")).filter((x) => x.length >= 14);
    const mine = new Set(sentences(text));
    expect(EARNED_INCOME_CREDIT_FAQ.flatMap((f) => sentences(`${f.question} ${f.answer}`)).filter((s) => mine.has(s))).toEqual([]);
    for (const s of ["165만원", "285만원", "330만원", "180만원", "310만원", "360만원", "점증", "점감", "평탄"]) expect(text, s).not.toContain(s);
    expect(below).toContain('href="/earned-income-credit#amounts"');
  });
});

describe("4) 제목·설명·카드·출처", () => {
  it("검색 제목은 '근로장려금 2027' 로 시작하고 34자 이하, 검색 설명은 80~120자, 날짜는 쓴 날", () => {
    expect(guide.metaTitle!.startsWith("근로장려금 2027 신청기간, 지급일")).toBe(true);
    expect(chars(guide.metaTitle!)).toBeLessThanOrEqual(34);
    expect(chars(guide.metaDescription!)).toBeGreaterThanOrEqual(80);
    expect(chars(guide.metaDescription!)).toBeLessThanOrEqual(120);
    expect(getGuideContentDate(guide)).toBe(GUIDE_EITC_DAY);
  });

  it("카드 글에는 '2027' 이 없고(#2027 태그 목록에 한 장이 늘어 그 아래 광고가 내려간다) '2026년' 은 남는다. 태그는 그대로", () => {
    const card = guideCards.find((c) => c.slug === SLUG)!;
    expect([card.title, card.description]).toEqual(["근로장려금 신청기간, 지급일, 조건", "2026년 소득은 3월 1~15일이나 5월에 신청하고, 6월이나 8~9월에 받습니다."]);
    expect(`${card.title} ${card.description}`).not.toContain("2027");
    expect(card.tags).toEqual(["근로장려금", "자녀장려금", "EITC", "저소득", "소득지원", "2026"]);
  });

  it("해가 바뀌면 틀리는 말과 옛 글의 말이 없고, 제목에 그림 글자가 없다", () => {
    const all = `${guide.title} ${guide.description} ${guide.metaTitle} ${guide.metaDescription} ${text}`;
    expect(all).not.toMatch(/올해|내년|작년|이번 달|곧 |현재|완벽|놓치면 손해|총정리/);
    expect(all).not.toMatch(/\bNaN\b|undefined|\[object|\$\{/);
    expect(full).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    // 옛 글은 '한 번 설정하면 놓칠 위험이 없습니다'(자동신청은 2년), '국세·지방세 체납'(국세만)이라고 적었다
    expect(all).not.toMatch(/놓칠 위험이 없|지방세/);
  });

  it("안쪽 주소가 모두 있고, 출처는 국세청·국세상담센터·국가법령정보센터뿐이며 겹치지 않는다", () => {
    const known = new Set(["/", ...urlLedger.sitemap]);
    for (const [, href] of full.matchAll(/href="(\/[^"#?]*)/g)) expect(known.has(href), href).toBe(true);
    const urls = [...full.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThanOrEqual(13);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(new URL(url.replace(/&amp;/g, "&")).hostname, url).toMatch(/^(www\.nts\.go\.kr|call\.nts\.go\.kr|www\.law\.go\.kr)$/);
    expect(plain(below)).toContain("2026년 12월 27일 확인");
  });

  it("자주 묻는 질문이 FAQPage 로 읽히고, 사이트 검색이 물음마다 맞는 쪽을 먼저 보여 준다", () => {
    expect(extractGuideFaqs(full)).toHaveLength(7);
    for (const q of ["근로장려금 신청", "근로장려금 신청기간", "근로장려금 지급일", "근로장려금 반기 신청", "근로장려금 재산", "근로장려금 놓치면", "근로장려금 환수", "근로장려금 탈락", "근로장려금 3월 5월 차이", "반기 신청 놓치면", "근로장려금 대학생", "자녀장려금 조건", "자녀장려금 신청기간"]) expect(searchEntries(q)[0]?.href, q).toBe(`/guides/${SLUG}`);
    for (const q of ["근로장려금", "근로장려금 계산기", "근로장려금 산정표", "근로장려금 계산식", "근로장려금 맞벌이", "근로장려금 알바", "EITC"]) expect(searchEntries(q)[0]?.href, q).toBe("/earned-income-credit");
  });

  it("글꼴 — 드문 글자 하나 때문에 90KB 파일을 더 받지 않는다", () => {
    const rare = new Set([...koreanSubsets.extraCharacters.slice(1).join("")]);
    expect([...new Set(`${guide.title} ${guide.description} ${plain(full)}`)].filter((ch) => rare.has(ch))).toEqual([]);
  });
});
