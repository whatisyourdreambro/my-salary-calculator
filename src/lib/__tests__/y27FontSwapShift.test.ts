// 웹 글꼴이 도착하는 순간의 화면 밀림(CLS) 방지 가드 (2026-12-25)
//  1) 시스템 글꼴 폭 보정 — globals.css 의 fallback-faces 묶음(생성: src/app/fonts/build-fallback-faces.py)
//  2) 회사 상세 머리글 — 분류 배지가 휴대폰에서 제목 줄에 끼지 않는다(배지가 다음 줄로 튀며 CLS 0.2)
//  3) 첫 화면 머리글 문단은 글 한 덩어리 — 굵은 글씨·값마다 조각이 나뉘면 조각이 줄 사이를 건너뛴다
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(path.resolve(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");
const css = read("src/app/globals.css");
const faces = css.split("/* fallback-faces:start")[1].split("/* fallback-faces:end */")[0].match(/@font-face \{[^}]*\}/g) ?? [];

describe("시스템 글꼴 폭 보정", () => {
  it("맑은 고딕·Noto 두 글꼴 × 굵기 2 × 글자 묶음 7 = 28개, 모두 기기에 있는 글꼴만 쓴다", () => {
    expect(faces).toHaveLength(28);
    for (const face of faces) {
      expect(face).toMatch(/src: local\("/);
      expect(face).not.toContain("url(");
      expect(face).toMatch(/size-adjust: \d+(\.\d+)?%/);
      expect(face).toContain("unicode-range:");
    }
  });

  it("보정 글꼴은 웹 글꼴 여섯 개보다 뒤, 원래 시스템 글꼴보다 앞 — 웹 글꼴이 도착한 뒤의 배치는 그대로다", () => {
    const stack = /--font-site-sans:\s*([^;]+);/.exec(css)![1].split(",").map((name) => name.trim().replace(/"/g, ""));
    expect(stack.slice(0, 6).every((name) => name.startsWith("var(--font-pretendard"))).toBe(true);
    expect(stack.slice(6, 10)).toEqual(["Apple SD Gothic Neo", "MSY Malgun", "MSY Noto", "Malgun Gothic"]);
  });

  it("한글 폭 비율은 글꼴 폭에서 나온 값이다(Pretendard 0.864em ÷ 맑은 고딕 1.0em, Noto 0.92em)", () => {
    const hangul = faces.filter((face) => face.includes("U+AC00-D7A3"));
    expect(hangul.map((face) => Number(/size-adjust: ([\d.]+)%/.exec(face)![1]))).toEqual([86.4, 86.4, 93.9, 93.9]);
  });
});

describe("첫 화면 머리글", () => {
  it("회사 상세: 제목은 글 한 덩어리, 배지는 휴대폰에서 제목 줄 밖", () => {
    const source = read("src/app/salary-db/[id]/CompanyDetailClient.tsx");
    expect(source).toContain('<h1 className="ms-title">{`${company.name.ko} 연봉 2026`}</h1>');
    // 이 상자가 배지의 기준 자리다 — 제목 줄(배지의 부모)을 통째로 움직이면 배지가 그동안 엉뚱한 곳에 놓인다
    expect(source).toMatch(/<div data-ms-enter="each" className="relative min-w-0">/);
    expect(source).toMatch(/<div data-ms-enter="each" className="mb-4 flex flex-wrap items-center gap-3">/);
    expect(source).toMatch(/<span className="absolute left-\[4\.25rem\] top-\[-3\.9375rem\] whitespace-nowrap md:static /);
  });

  it.each([
    ["src/app/salary-db/compare/[slug]/page.tsx", 'text-muted-blue dark:text-canvas-300 mb-6">'],
    ["src/app/salary-db/listed/[stockCode]/page.tsx", '<p className="speakable-summary'],
    ["src/app/salary-db/listed/industry/[industryId]/page.tsx", '<p className="speakable-summary'],
    ["src/app/calc/samsung-bonus/page.tsx", '<p className="text-base sm:text-lg font-medium'],
    ["src/app/calc/sk-hynix-bonus/page.tsx", '<p className="text-base sm:text-lg text-faint-blue'],
    ["src/app/calc/kia-bonus/page.tsx", '<p className="text-base sm:text-lg text-faint-blue'],
    ["src/app/civil-servant-pay-2027/page.tsx", '<p className="text-base sm:text-lg text-muted-blue'],
  ])("%s 첫 문단에 굵은 글씨 조각이 없다", (file, start) => {
    const source = read(file);
    const at = source.indexOf(start);
    expect(at).toBeGreaterThan(0);
    expect(source.slice(at, source.indexOf("</p>", at))).not.toContain("<strong");
  });
});
