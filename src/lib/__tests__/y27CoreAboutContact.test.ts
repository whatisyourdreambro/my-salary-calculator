import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.hoisted(() => ({ value: "" }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/contact",
  useSearchParams: () => new URLSearchParams(query.value),
}));
import ContactForm, { withReport } from "@/app/contact/ContactForm";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

describe("/about 데이터 출처 링크 (2026-12-25)", () => {
  const about = read("src/app/about/page.tsx");

  it("오류 화면·사진 뉴스 목록으로 가던 주소 대신 요율이 적힌 공식 쪽으로 연결한다", () => {
    expect(about).not.toContain('url: "https://www.comwel.or.kr/comwel/info/info/insrcmprt.jsp"');
    expect(about).not.toContain("wbhaea01400m01");
    expect(about).toContain('url: "https://www.comwel.or.kr/comwel/paym/paym/tari.jsp"');
    expect(about).toContain('url: "https://www.law.go.kr/법령/국민건강보험법시행령/제44조"');
  });
});

describe("비공개 문의 양식의 관련 페이지 칸", () => {
  beforeEach(() => { query.value = ""; });

  it("알려진 source 는 경로로 채운다", () => {
    query.value = "source=about&type=data_correction";
    const html = renderToStaticMarkup(createElement(ContactForm));
    expect(html).toContain('value="/about"');
    expect(html).toContain('value="data_correction" selected');
  });

  it.each(["constructor", "__proto__", "toString", "unknown"])("모르는 source(%s)는 빈칸으로 둔다", (source) => {
    query.value = `source=${source}`;
    const html = renderToStaticMarkup(createElement(ContactForm));
    expect(html).toMatch(/<input id="inquiry-page"[^>]*value=""/);
  });
});

describe("신고 형식으로 채우기가 쓴 글을 지우지 않는다", () => {
  const report = "문제 유형: 욕설·모욕 표현\n위치: 두 번째 문단";

  it("빈칸이면 신고 형식만, 쓴 글이 있으면 그 아래에 붙인다", () => {
    expect(withReport("  ", report)).toBe(report);
    expect(withReport("표의 숫자가 다릅니다. ", report)).toBe(`표의 숫자가 다릅니다.\n\n${report}`);
  });
  it("같은 신고 형식으로 두 번 눌러도 쓴 글이 남는다", () => {
    const once = withReport("표의 숫자가 다릅니다.", report)!;
    expect(withReport(once, report)).toBe(once);
  });
  it("500자까지는 붙이고, 넘으면 바꾸지 않도록 null 을 준다", () => {
    const room = 500 - report.length - 2;
    expect(withReport("가".repeat(room), report)).toHaveLength(500);
    expect(withReport("가".repeat(room + 1), report)).toBeNull();
  });
});

describe("새 로고 아이콘 주소", () => {
  it("shortcut icon 주소는 그대로, 1년 저장된 옛 파일이 있는 svg·애플 아이콘만 새 주소다", () => {
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain('"https://www.moneysalary.com/favicon.svg?v=20261225"');
    expect(layout).toContain('"https://www.moneysalary.com/apple-touch-icon.png?v=20261225"');
    expect(layout).not.toMatch(/favicon\.ico\?/);
  });
});
