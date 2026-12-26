import { describe, expect, it } from "vitest";
import { autumn2026Guides } from "../guides/autumn-2026-season";
import { koGuideCards } from "../guidesData";
import { filterAndSortGuides } from "../guideDiscovery";
import { withoutHeldBackGuides } from "../guideReleaseHoldback";

// 2026-12-25: 가을에 쓴 전망·미리보기 글을 해가 바뀌어도 맞는 문장으로 고친 뒤 되돌아가지 않게 고정한다.
const guide = (slug: string) => autumn2026Guides.find((g) => g.slug === slug)!;
const REL_YEAR = /올해|내년|작년|이번 달/;

describe("연말정산 간소화 안내 (국세청 2026-12-16 안내)", () => {
  const g = guide("hometax-year-end-preview-2026");
  it("1월 일정이 국세청 안내와 같다", () => {
    expect(g.title).toBe("연말정산 간소화 1월 15일, 내가 할 일");
    expect(g.content).toContain('<p class="lead">연말정산 간소화는 <strong>2027년 1월 15일(금)</strong>에 열리고');
    for (const row of [
      "<td>1월 14일</td><td>근로자 명단 등록</td>",
      "<td>1월 15일</td><td>간소화 개통</td>",
      "<td>1월 19일</td><td>자료 제공 동의</td>",
      "1월 15~17일에 신고",
      "1월 20일에 회사로",
    ]) expect(g.content, row).toContain(row);
  });
  it("상대 연도 표현이 없다", () => expect(`${g.title}${g.description}${g.content}`).not.toMatch(REL_YEAR));
});

describe("삼성 OPI·SK하이닉스 PS 전망", () => {
  const opi = guide("samsung-opi-forecast-2027");
  const ps = guide("sk-hynix-ps-forecast-2027");
  it("발표된 3분기 실적을 싣고 지난 3분기 컨센서스를 전망으로 두지 않는다", () => {
    expect(ps.content).toContain("<td>2026년 3분기</td><td>104조 6,155억원</td><td>83조 3,338억원</td>");
    expect(opi.content).not.toContain("3분기 컨센서스");
  });
  it("특별경영성과급 재원은 DS부문 영업이익의 10.5%다", () => {
    expect(ps.content).toContain("영업이익의 10.5%");
    for (const g of [opi, ps]) {
      expect(g.content).not.toContain("12% 수준");
    }
  });
  it("2026년분 PS 지급 방식과 확정 시점을 바르게 적는다", () => {
    expect(ps.content).toContain("현금을 50%로 높인 수정안이 찬성 57.08%로 가결");
    expect(opi.content).toContain("2026년 1월 16일 확정, 1월 30일 지급");
    expect(opi.content).not.toContain("1월 중순 회사 발표"); // 2027년 발표일은 공지 전
    expect(ps.content).not.toContain("하반기 본격 확대 예정");
    expect(opi.content).not.toContain("12월 말~1월 초");
  });
  it("상대 연도 표현이 없다", () => {
    for (const g of [opi, ps]) expect(`${g.title}${g.description}${g.content}`, g.slug).not.toMatch(REL_YEAR);
  });
});

// /guides?q=<태그> 는 6장을 넘을 때만 목록 중간 광고가 생긴다. 카드 글을 고쳐도 운영(2026-12-25 origin/main)과 같은 장수를 지킨다.
it("태그 1월 목록은 7장 그대로다", () => {
  expect(filterAndSortGuides(withoutHeldBackGuides(koGuideCards), { query: "1월" })).toHaveLength(7);
});
