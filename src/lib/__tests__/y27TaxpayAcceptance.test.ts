// src/lib/__tests__/y27TaxpayAcceptance.test.ts
//
// 2026-12-25 게시 전 최종 검토(세금·급여)에서 고친 문장 고정.
//   · 종부세 2027년분: 1세대 1주택은 공시가격 14억원을 넘어야 낸다(제7조) — 공제액(제8조, 비거주 12억원)만 적으면 12~14억원 비거주 1주택도 내는 것처럼 읽힌다
//   · 경정청구 5년: 신고한 사람은 신고기한부터, 회사 정산으로 끝낸 사람은 그 세금의 납부기한부터(국세기본법 제45조의2 제1항·제5항)
//   · 해가 바뀌면 틀리는 링크 설명이 없다
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { hubs } from "@/lib/hubs";
import { getTopicNextSteps } from "@/lib/topicNextSteps";

const page = (route: string) => readFileSync(resolve(process.cwd(), `src/app/${route}/page.tsx`), "utf8").replace(/\r\n/g, "\n");

describe("종부세 2027년분 — 내는 기준 14억원과 공제액 12·14억원", () => {
  it.each(["property-holding-tax-2026", "tax-reform-2026"])("/%s 는 14억원 이하 1세대 1주택이 내지 않는다고 적는다", (route) => {
    expect(page(route)).toContain("공시가격이 14억원 이하인 1세대 1주택자는 거주하지 않아도 종부세를 내지 않습니다(종합부동산세법 제7조)");
  });

  it("보유세 쪽 비교표의 첫 줄은 내는 사람 기준이고 마지막 광고 아래에 있다", () => {
    const s = page("property-holding-tax-2026");
    expect(s).toContain('item: "내는 사람 (공시가격 합계)"');
    expect(s.indexOf("HOLDING_TAX_2027_ROWS.map")).toBeGreaterThan(s.lastIndexOf("<MultiplexAd"));
  });
});

describe("경정청구 5년을 세기 시작하는 날", () => {
  it("중도퇴사 쪽은 신고한 사람과 회사 정산으로 끝낸 사람을 나눠 말한다", () => {
    const s = page("year-end-tax-mid-resign");
    expect(s).toContain("신고기한부터 세므로 2026년 귀속분은 2032년 5월 31일까지입니다");
    expect(s).toContain("그 세금의 납부기한(보통 급여를 받은 달의 다음 달 10일)부터 세므로");
  });
});

describe("해가 바뀌어도 맞는 링크 설명", () => {
  it("연말정산 체크리스트 카드와 절세 허브의 세법 링크", () => {
    const step = getTopicNextSteps("/year-end-tax-settlement-2026").find((s) => s.href === "/year-end-tax-checklist");
    expect(step?.description).toBe("공제 항목을 신용카드·연금저축·기부금·월세 등 분야별로 점검하세요.");
    const hrefs = hubs.flatMap((hub) => hub.sections.flatMap((section) => section.links));
    expect(hrefs.find((link) => link.href === "/tax-changes-2026")?.desc).toBe("바뀐 세법 핵심");
  });
});
