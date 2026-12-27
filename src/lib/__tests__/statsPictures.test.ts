// 통계와 놀이(구역 F)의 그림들 — 100명의 언덕, 관람석, 경력 계단, 사분위 깃발, 세후 막대 (2026-12-27).
// 그림이 말하는 것이 글과 같은지, 광고 위의 자리를 키우지 않는지, 움직임이 한계를 지키는지 본다. 광고 자리는 브라우저로 따로 잰다.
import { readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));

import CareerSteps from "@/components/stats/CareerSteps";
import PaySlide from "@/components/stats/PaySlide";
import PeopleHill from "@/components/stats/PeopleHill";
import Quartiles from "@/components/stats/Quartiles";
import Stand from "@/components/stats/Stand";
import StatTable from "@/components/wage/StatTable";
import { industriesData } from "@/data/industriesData";
import { jobsData } from "@/data/jobsData";
import { salaryAtTop, salaryTopPercent } from "@/data/officialWageStats";
import { regionsData } from "@/data/regionsData";
import { BIN, BINS, CELL, CROWD, CROWD_PATH, heightAt, litFromLeft, litFromRight, place, rankOf100, TALLEST } from "@/lib/crowd";
import { formatManwonShort, formatManwonShortRange } from "@/lib/manwonFormat";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";
import { isStaticSalaryAmount, jobSalaryHref } from "@/lib/salaryStaticParams";

const render = (element: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(element);
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const css = readFileSync("src/components/stats/stats.module.css", "utf8").replace(/\r\n/g, "\n").replace(/\/\*[\s\S]*?\*\//g, "");

describe("직장인 100명", () => {
  it("칸의 사람을 모두 더하면 100명이고, 칸마다 수가 통계의 비율과 맞는다", () => {
    expect(CROWD).toHaveLength(BINS);
    expect(CROWD.reduce((a, b) => a + b, 0)).toBe(100);
    for (let bin = 0; bin < BINS - 1; bin++) {
      const share = salaryTopPercent(bin * BIN) - salaryTopPercent((bin + 1) * BIN);
      expect(Math.abs(CROWD[bin] - share), `${bin * BIN}만원 칸`).toBeLessThanOrEqual(1.5);
    }
    expect(Math.abs(CROWD[BINS - 1] - salaryTopPercent((BINS - 1) * BIN))).toBeLessThanOrEqual(1);
  });

  it("칠한 사람의 수는 글의 순위와 정확히 같다 — 왼쪽부터도 오른쪽부터도", () => {
    const seats = ({ left, rows }: { left: number; rows: number }) => CROWD.slice(0, Math.round(left * BINS)).reduce((a, b) => a + b, 0) + rows;
    for (let count = 0; count <= 100; count++) {
      expect(seats(litFromLeft(count)), `${count}`).toBe(count);
      expect(100 - seats(litFromRight(count)), `${count}`).toBe(count);
    }
    expect([0.03, 0.9, 1.4, 45.56, 99.7, 100].map(rankOf100)).toEqual([1, 1, 1, 46, 100, 100]);
  });

  it("자리는 언덕 안에 있고, 딛는 높이는 그 칸(두 칸에 걸치면 높은 쪽)의 사람 수다", () => {
    expect([0, 6_250, 12_500, 90_000].map(place)).toEqual([0, 0.5, 1, 1]);
    expect(heightAt(3_250)).toBe(CROWD[6]);
    expect(heightAt(4_000)).toBe(Math.max(CROWD[7], CROWD[8]));
    expect(heightAt(0)).toBe(CROWD[0]);
    expect(heightAt(1_000_000)).toBe(CROWD[BINS - 1]);
    for (let manwon = 0; manwon < 14_000; manwon += 50) expect(heightAt(manwon)).toBeLessThanOrEqual(TALLEST);
    // 사람 무늬 한 칸의 배수로만 그려 반쪽 사람이 없다
    for (const [, rise] of CROWD_PATH.matchAll(/v-([\d.]+)h/g)) expect(Math.abs(Number(rise) / CELL.h - Math.round(Number(rise) / CELL.h))).toBeLessThan(0.01);
    expect(CROWD_PATH).not.toMatch(/NaN|undefined/);
  });

  it("언덕 그림은 읽어 주지 않고, 값은 CSS 변수로만 넘긴다", () => {
    const html = render(createElement(PeopleHill, { manwon: 5_000, topPercent: salaryTopPercent(5_000) }));
    expect(html.startsWith('<span aria-hidden="true"')).toBe(true);
    expect(html).toMatch(/--x0:0\.\d+;--x1:0\.\d+;--y:[\d.]+;--tall:0\.3816;--at:0\.4;--up:0\.\d+/);
    expect(html).toContain("<b>나</b>");
    expect(html.match(/<svg/g)).toHaveLength(3); // 회색 언덕, 파란 언덕, 나
  });

  it("관람석: 나보다 뒤에 있는 사람만 차고, '앞의 몇 명'은 윗줄 오른쪽부터 그만큼이다", () => {
    const filled = (html: string) => [...html.matchAll(/<span[^>]*><svg[^>]*>.*?<path d="M\d+ 0h(\d+)v/g)].reduce((sum, m) => sum + Number(m[1]) / CELL.w, 0);
    for (const rank of [1, 10, 20, 34, 46, 80, 81, 99, 100]) {
      expect(filled(render(createElement(Stand, { rank }))), `나 ${rank}`).toBe(100 - rank);
      expect(filled(render(createElement(Stand, { rank, top: true }))), `앞의 ${rank}명`).toBe(rank);
    }
    // 이미지로 저장하는 카드 안에 있다 — 색을 스타일시트의 변수에 맡기지 않는다
    expect(render(createElement(Stand, { rank: 46 }))).not.toMatch(/var\(--(?!i)/);
  });
});

describe("경력 계단", () => {
  const steps = (salary: (typeof jobsData)[number]["salary"]) => render(createElement(CareerSteps, { salary, money: formatManwonShort, range: formatManwonShortRange, href: jobSalaryHref }));

  it("세 단계의 평균·범위·세후 월급이 모두 글로 있고, 기둥의 높이는 평균에 비례한다", () => {
    for (const { salary, id } of [...jobsData, ...industriesData, ...regionsData]) {
      const html = steps(salary as (typeof jobsData)[number]["salary"]);
      const words = text(html);
      const top = Math.max(salary.entry.avg, salary.junior.avg, salary.senior.avg);
      const tall = [...html.matchAll(/--v:([\d.]+)/g)].map((m) => Number(m[1]));
      [salary.entry, salary.junior, salary.senior].forEach(({ avg, min, max }, i) => {
        expect(words, id).toContain(`평균 ${formatManwonShort(avg)}`);
        expect(words.replace(/ (?=만?원)/g, ""), id).toContain(formatManwonShortRange(min, max));
        expect(words, id).toContain(`세후 월 ${getMonthlyNetEstimateManwon(avg).toLocaleString("ko-KR")}만 원`);
        expect(tall[i], id).toBeCloseTo(avg / top, 3);
      });
      expect(html.match(/href="\/salary\/\d+"/g), id).toHaveLength(3);
      expect(html, id).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

describe("세후 막대(직업 쪽)", () => {
  it("칸은 예순 안팎이고, 모든 칸의 금액·세후·주소가 짝이 맞으며 있는 쪽으로만 간다", () => {
    for (const job of jobsData) {
      const { entry, junior, senior } = job.salary;
      const html = render(createElement(PaySlide, {
        title: "세후 실수령액 바로 계산", name: job.name, from: entry.min, to: senior.max, start: job.salary.overall,
        marks: [["신입", entry.avg], ["주니어", junior.avg], ["시니어", senior.avg]], money: formatManwonShort, href: jobSalaryHref,
      }));
      const last = Number(/type="range"[^>]*max="(\d+)"/.exec(html)![1]);
      expect(last, job.id).toBeLessThanOrEqual(66);
      expect(last, job.id).toBeGreaterThanOrEqual(5);
      expect(html, job.id).toContain(`aria-valuetext="연봉 ${formatManwonShort(job.salary.overall)}, 세후 월 약 ${getMonthlyNetEstimateManwon(job.salary.overall).toLocaleString("ko-KR")}만원"`);
      const target = Number(/data-q="to" href="\/salary\/(\d+)"/.exec(html)![1]);
      expect(isStaticSalaryAmount(target), job.id).toBe(true);
      expect(text(html), job.id).toMatch(/신입 (?:주니어 )?시니어/); // 가운데 표시는 옆 글과 닿으면 뺀다
    }
  });
});

describe("사분위 깃발과 표의 막대", () => {
  it("이름과 금액은 글로 있고, 줄과 깃대는 읽어 주지 않는다", () => {
    const html = render(createElement(Quartiles, { marks: [["하위 25%", "4,000만원"], ["중위 연봉 (상위 50%)", "4,550만원"], ["상위 25%", "5,500만원"]] }));
    expect(text(html)).toContain("하위 25% 4,000만원 중위 연봉 (상위 50%) 4,550만원 상위 25% 5,500만원");
    expect(html.match(/<dt/g)).toHaveLength(3);
  });

  it("막대는 줄의 첫 칸 안에 있고 글을 바꾸지 않는다. 막대가 없으면 표는 종전 그대로다", () => {
    const table = { caption: "표", head: ["상위", "연봉"], rows: [1, 10].map((top) => [`상위 ${top}%`, `${salaryAtTop(top)}`]) };
    const plain = render(createElement(StatTable, table));
    const barred = render(createElement(StatTable, { ...table, bars: [1, 0.45] }));
    expect(plain).not.toMatch(/data-ms-(?:bar|quiet)/);
    expect(barred.match(/<tr data-ms-quiet=""/g)).toHaveLength(2);
    expect(barred).toMatch(/<th scope="row"[^>]*><span class="[^"]*" style="--v:1"><i data-ms-bar=""><\/i><\/span>상위 1%/);
    expect(text(barred)).toBe(text(plain));
  });
});

describe("그림의 스타일", () => {
  it("끝없이 도는 것도, 끝난 모습을 붙드는 것도 없다", () => {
    expect(css).not.toMatch(/infinite|forwards|\bboth\b/);
    expect(css.match(/animation: /g)!.length).toBeGreaterThan(8);
  });
  it("키프레임은 옮기기·크기·투명도·자르기만 바꾼다", () => {
    for (const [, name, body] of css.matchAll(/@keyframes ([\w-]+) \{((?:[^{}]|\{[^{}]*\})*)\}/g)) {
      const props = [...body.matchAll(/[{;]\s*([a-z-]+):/g)].map((m) => m[1]);
      expect(props.length, name).toBeGreaterThan(0);
      expect(props.filter((prop) => !/^(?:opacity|transform|translate|scale|clip-path)$/.test(prop)), name).toEqual([]);
    }
  });
  it("전환은 자리 계산이 없는 속성에만 건다", () => {
    for (const [, value] of css.matchAll(/transition: ([^;]+);/g)) expect(value).toMatch(/^(?:none|(?:clip-path|translate|scale|background-color|opacity) )/);
  });
});
