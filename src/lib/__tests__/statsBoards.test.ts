// 구역 F 의 판들 — 시·도 칸 지도, 자리 줄, 나이 기둥, 업계 순위, 직업 순위와 놀이 쪽의 스타일 (2026-12-28).
// 자바스크립트가 오기 전의 서버 HTML 에 글·금액·링크가 모두 있는지, 그림이 값과 같은지, 움직임이 한계를 지키는지 본다.
import { readdirSync, readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));

import AgeBoard from "@/components/stats/AgeBoard";
import CompanyRace from "@/components/stats/CompanyRace";
import JobBoard from "@/components/stats/JobBoard";
import PayRange from "@/components/stats/PayRange";
import RankStrip from "@/components/stats/RankStrip";
import RegionMap from "@/components/stats/RegionMap";
import { industriesData } from "@/data/industriesData";
import { regionsData } from "@/data/regionsData";
import { regionAverage, sortByAverage } from "@/lib/regionAverage";

const render = (element: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(element);
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const variable = (html: string, name: string) => [...html.matchAll(new RegExp(`${name}:([\\d.]+)`, "g"))].map((m) => Number(m[1]));

/** 지도에 오르는 곳 — 판교·여의도처럼 시·도가 아닌 곳은 빠진다 */
const provinces = sortByAverage(regionsData).filter((region) => regionAverage(region).official).map((region) => ({ id: region.id, name: region.nameShort, manwon: regionAverage(region).manwon }));

describe("시·도 칸 지도", () => {
  const html = render(createElement(RegionMap, { year: 2025, regions: provinces }));
  it("17곳이 저마다 다른 칸에 있고, 이름·금액·링크가 글로 있다", () => {
    expect(provinces).toHaveLength(17);
    const cells = [...html.matchAll(/grid-area:(\d) \/ (\d)/g)].map((m) => `${m[1]}-${m[2]}`);
    expect(new Set(cells).size).toBe(17);
    for (const { id, name, manwon } of provinces) {
      const tile = new RegExp(`<a href="/region/${id}"[^>]*>(.*?)</a>`).exec(html);
      expect(tile, id).not.toBeNull();
      expect(text(tile![1])).toBe(`${name} 평균 연봉 ${manwon.toLocaleString("ko-KR")} 만원`);
    }
  });
  it("가장 높은 곳이 가장 진하고 가장 낮은 곳이 가장 옅다. 다섯 단계만 쓴다", () => {
    const shade = (id: string) => Number(new RegExp(`<a href="/region/${id}" class="[^"]*t(\\d)`).exec(html)![1]);
    expect(shade(provinces[0].id)).toBe(5);
    expect(shade(provinces[16].id)).toBe(1);
    const shades = provinces.map(({ id }) => shade(id));
    expect([...shades].sort((a, b) => b - a)).toEqual(shades); // 금액 순서와 진하기 순서가 같다
    for (const step of shades) expect([1, 2, 3, 4, 5]).toContain(step);
  });
});

describe("한 줄 위의 자리", () => {
  it("자리 줄: 이곳과 나머지 16곳이 값대로 놓이고 양 끝의 이름과 금액이 글로 있다", () => {
    const others = provinces.map(({ name, manwon }) => [name, manwon] as const);
    for (const { name, manwon } of provinces) {
      const html = render(createElement(RankStrip, { name, value: manwon, others }));
      const low = provinces[16].manwon, high = provinces[0].manwon;
      expect(variable(html, "--at")[0]).toBeCloseTo((manwon - low) / (high - low), 3);
      expect(variable(html, "--x")).toHaveLength(16);
      expect(text(html)).toContain(`${provinces[16].name} ${low.toLocaleString("ko-KR")}`);
      expect(text(html)).toContain(`${provinces[0].name} ${high.toLocaleString("ko-KR")}`);
    }
  });
  it("업계 카드의 줄: 신입 ≤ 평균 ≤ 시니어가 줄 안에 있고 읽어 주지 않는다", () => {
    const max = Math.max(...industriesData.map((industry) => industry.salary.senior.avg));
    for (const { salary, id } of industriesData) {
      const html = render(createElement(PayRange, { entry: salary.entry.avg, avg: salary.overall, senior: salary.senior.avg, max }));
      const [a, b, c] = ["--a", "--b", "--c"].map((name) => variable(html, name)[0]);
      expect(a, id).toBeGreaterThan(0);
      expect(a, id).toBeLessThanOrEqual(c);
      expect(c, id).toBeLessThanOrEqual(b);
      expect(b, id).toBeLessThanOrEqual(1);
      expect(html, id).toMatch(/^<span aria-hidden="true"/);
    }
  });
});

describe("고르는 판의 첫 모습은 서버가 그린다", () => {
  it("나이 기둥: 여섯 나이의 금액이 단추에 있고, 처음 답은 둘째 나이다", () => {
    const rows = [["20", "20대 이하", 2_706], ["30", "30대", 4_595], ["40", "40대", 5_785], ["50", "50대", 5_440], ["60", "60대", 3_452], ["70", "70대 이상", 1_890]]
      .map(([key, label, pay]) => ({ key: String(key), label: String(label), pay: [Number(pay), Number(pay) + 100, Number(pay) - 100], net: [200, 210, 190] }));
    const html = render(createElement(AgeBoard, { rows, means: [4_634, 5_400, 3_600] }));
    for (const { label, pay } of rows) expect(text(html)).toContain(`평균 ${pay[0].toLocaleString("ko-KR")} 만원 ${label}`);
    expect(text(html)).toContain("30대 평균 연봉 4,595만원");
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(2); // 30대, 전체
    expect(text(html)).toContain("기둥을 눌러 내 나이를 골라 보세요.");
    const bars = [...html.matchAll(/<button type="button" aria-pressed="(?:true|false)" style="--v:([\d.]+)/g)].map((m) => Number(m[1]));
    expect(bars).toHaveLength(6);
    expect(Math.max(...bars)).toBeLessThanOrEqual(1);
  });

  it("업계 순위: 받은 차례 그대로 열 줄, 줄마다 신입·시니어 금액과 회사 링크", () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({ id: `c${i}`, name: `회사${i}`, art: i % 2 ? "bank" as const : "chip" as const, entry: 6_000 - i * 100, senior: 10_000 + i * 100 }));
    const html = render(createElement(CompanyRace, { rows, pictures: { chip: { avif: "/chip.avif", webp: "/chip.webp" }, bank: { avif: "/bank.avif", webp: "/bank.webp" } } }));
    expect([...html.matchAll(/href="\/salary-db\/(c\d)"/g)].map((m) => m[1])).toEqual(rows.map((row) => row.id));
    expect(text(html)).toContain("1 회사0 신입 6,000만원 시니어 1억원");
    // 업종 그림(종전 이모지)은 장식이라 읽어 주지 않는다
    expect([...html.matchAll(/<span data-art="(chip|bank)" aria-hidden="true"/g)].map((m) => m[1])).toEqual(rows.map((row) => row.art));
    expect(html.match(/<img src="\/(?:chip|bank)\.webp" alt=""/g)).toHaveLength(10);
    expect(html.match(/aria-pressed="true"[^>]*>신입 순/g)).toHaveLength(1);
  });

  it("직업 순위: 열 줄이 표로 읽히고, 분야 단추와 전체 보기 링크가 있다", () => {
    const top = Array.from({ length: 10 }, (_, i) => ({ id: `직업${i}`, rank: i + 1, name: `직업${i}`, pay: `${9_000 - i * 100}만원`, manwon: 9_000 - i * 100, href: i ? `/job/j${i}` : null }));
    const html = render(createElement(JobBoard, { title: createElement("h2", null, "순위"), note: null, top, fields: [{ id: 3, name: "의료·보건", count: 40 }], total: 461, caption: "중위 연봉이 높은 직업", module: "x" }));
    expect(html.match(/<tr role="row"/g)).toHaveLength(10);
    expect(html).toContain("<caption class=\"sr-only\">중위 연봉이 높은 직업</caption>");
    expect(text(html)).toContain("전체 의료·보건");
    expect(html).toContain('href="#ranking"');
    expect(variable(html, "--v")[0]).toBe(1);
    expect(html).not.toContain('href="null"');
  });
});

describe("놀이 쪽의 스타일", () => {
  const css = readFileSync("src/components/play/play.module.css", "utf8").replace(/\r\n/g, "\n").replace(/\/\*[\s\S]*?\*\//g, "");
  it("끝없이 도는 것도, 끝난 모습을 붙드는 것도 없다. 되풀이는 정한 횟수뿐", () => {
    expect(css).not.toMatch(/infinite|forwards|\bboth\b/);
  });
  it("키프레임과 전환은 자리 계산이 없는 속성만 바꾼다", () => {
    const calm = /^(?:opacity|transform|translate|rotate|scale|clip-path|stroke-dashoffset|background-position|background-color|border-color|color|visibility|animation-timing-function)$/;
    for (const [, name, body] of css.matchAll(/@keyframes ([\w-]+) \{((?:[^{}]|\{[^{}]*\})*)\}/g)) {
      const props = [...body.matchAll(/[{;]\s*([a-z-]+):/g)].map((m) => m[1]);
      expect(props.filter((prop) => !calm.test(prop)), name).toEqual([]);
    }
    for (const [, value] of css.matchAll(/transition: ([^;]+);/g)) {
      // 곡선의 괄호 안 쉼표는 빼고 나눈다
      for (const part of value.replace(/\([^)]*\)/g, "").split(",")) if (part.trim() !== "none") expect(part.trim().split(/\s+/)[0], value).toMatch(calm);
    }
  });
  it("색종이와 이름 고르기는 노는 동안 쓰지 않는다 — 게임 셋은 끝난 화면에서만", () => {
    for (const file of ["tetris", "flappy"]) expect(readFileSync(`src/app/fun/${file}/page.tsx`, "utf8")).not.toMatch(/burst|<Cheer/);
    const allocator = readFileSync("src/app/fun/asset-allocator/page.tsx", "utf8");
    expect(allocator.indexOf("<Cheer")).toBeGreaterThan(allocator.indexOf('{gameState === "gameover" && ('));
  });
  it("놀이 쪽은 framer-motion 과 canvas-confetti 를 받지 않는다", () => {
    const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(`${dir}/${entry.name}`) : /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [`${dir}/${entry.name}`] : []);
    for (const file of [...walk("src/app/fun"), ...walk("src/app/lotto"), ...walk("src/app/mbti-salary"), ...walk("src/app/fortune-2026"), ...walk("src/app/work-clock"), ...walk("src/components/play"), ...walk("src/components/stats"),
      "src/components/RandomDrawGame.tsx", "src/components/WeekendDutyGame.tsx", "src/components/IdealTypeWorldCup.tsx", "src/components/BoxingGame.tsx"]) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/from ["'](?:framer-motion|canvas-confetti|recharts)["']|import\(["'](?:canvas-confetti|recharts)["']\)/);
    }
  });
});
