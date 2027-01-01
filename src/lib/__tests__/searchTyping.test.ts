// 머리글 검색 (2026-12-27) — 치는 도중의 한글, 첫소리, 한/영 자판, 잘못 친 글자, 금액, 없는 주소. 방문자가 받는 가벼운 목록(searchLight)으로 본다.
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { lookUp } from "@/components/header/SearchBody";
import { occupationPages } from "@/data/occupations";
import { PUBLIC_INSTITUTIONS } from "@/data/publicInstitutions";
import { COMPANY_NICKNAMES } from "@/lib/companyNicknames";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { publicInstitutionPath } from "@/lib/publicInstitutionPages";
import { amountAnswer } from "@/lib/searchEngine";
import { distance, fromQwerty, hangulSpan, initials, keystrokes, typedInitials } from "@/lib/searchHangul";
import { searchIndex } from "@/lib/searchIndex";
import * as light from "@/lib/searchLight";
import { markSegments } from "@/lib/searchMark";
import { packSearchRows } from "@/lib/searchPack";
import { parseRecent, RECENT_LIMIT, withRecent } from "@/lib/recentSearch";
import { calculateSalary2026 } from "@/lib/TaxLogic";

const titles = (query: string, n = 6) => light.searchEntries(query, n).map((entry) => entry.title);

/** 두벌식 자판이 "삼성전자"를 만드는 동안 칸에 보이는 글 */
const TYPED = ["ㅅ", "사", "삼", "삼ㅅ", "삼서", "삼성", "삼성ㅈ", "삼성저", "삼성전", "삼성전ㅈ", "삼성전자"];

describe("회사의 다른 이름", () => {
  const first = (query: string) => light.searchEntries(query, 3)[0]?.href;
  it("사람들이 치는 통칭과 똑같으면 그 회사가 맨 앞이다", () => {
    const pages = new Set(light.searchList.map((entry) => entry.href));
    const seen = new Map<string, string>();
    for (const [id, names] of Object.entries(COMPANY_NICKNAMES)) {
      expect(pages.has(`/salary-db/${id}`), id).toBe(true);
      for (const name of names.split("|")) {
        expect(seen.get(name), `${name} 이 두 회사에 있다`).toBeUndefined();
        seen.set(name, id);
        expect(first(name), name).toBe(`/salary-db/${id}`);
      }
    }
  });

  it("그 말로 시작하는 다른 회사보다 먼저다 — 현대차·한전·포스코", () => {
    expect([first("현대차"), first("한전"), first("포스코"), first("코레일"), first("카뱅 연봉")]).toEqual(["/salary-db/hyundai", "/salary-db/kepco", "/salary-db/posco", "/salary-db/korail", "/salary-db/kakaobank"]);
    // 제도 이름으로 찾는 말은 회사로 돌리지 않는다
    expect(first("국민연금")).not.toBe("/salary-db/nps");
  });

  it("검색에만 쓴다 — 회사 쪽의 화면·메타를 만드는 코드는 읽지 않는다", () => {
    for (const file of ["src/lib/seo.ts", "src/lib/companyPageMetadata.ts", "src/lib/salary-data/CompanyRepository.ts", "src/data/companyAliases.ts"]) expect(readFileSync(file, "utf8"), file).not.toMatch(/from "[^"]*companyNicknames"/);
  });
});

describe("치는 도중의 한글", () => {
  it("낱자로 풀면 덜 친 글이 언제나 다 친 글의 앞부분이다", () => {
    const goal = keystrokes("삼성전자");
    for (const typed of TYPED) expect(goal.startsWith(keystrokes(typed)), typed).toBe(true);
    expect(keystrokes("현대자동차").startsWith(keystrokes("현댖"))).toBe(true); // 받침은 다음 글자의 첫소리일 수 있다
    expect(keystrokes("과장")).toBe("ㄱㅗㅏㅈㅏㅇ");
    expect(keystrokes("값")).toBe("ㄱㅏㅂㅅ");
    expect(keystrokes("SK 1억")).toBe("SK 1ㅇㅓㄱ");
  });

  it("첫 글자부터 끝까지 한 번도 '검색 결과가 없습니다'가 나오지 않고, 삼성전자가 늘 첫 화면에 있다", () => {
    for (const typed of TYPED) {
      const found = titles(typed);
      expect(found.length, typed).toBeGreaterThanOrEqual(3);
      expect(found.slice(0, 3).some((title) => title.startsWith("삼성전자")), `${typed}: ${found.join(", ")}`).toBe(true);
    }
    for (const name of ["하이닉스", "퇴직금", "간호사", "실업급여", "연말정산", "카카오"]) {
      for (let i = 1; i <= name.length; i++) expect(light.searchEntries(name.slice(0, i), 5).length, name.slice(0, i)).toBeGreaterThan(0);
    }
  });

  it("첫소리만 쳐도 찾는다", () => {
    expect(initials("SK하이닉스")).toBe("SKㅎㅇㄴㅅ");
    expect(typedInitials("ㅅㅅㅈㅈ")).toBe("ㅅㅅㅈㅈ");
    expect(typedInitials("ㅄ")).toBe("ㅂㅅ");
    expect(typedInitials("삼ㅅ")).toBe("");
    expect(light.searchEntries("ㅅㅅㅈㅈ", 2).map((e) => e.href)).toEqual(["/calc/samsung-bonus", "/salary-db/samsung-electronics"]);
    expect(light.searchEntries("ㅎㅇㄴㅅ", 1)[0].href).toBe("/salary-db/sk-hynix");
    expect(titles("ㅌㅈㄱ")[0]).toMatch(/^퇴직금/);
    // 긴 제목 한가운데의 첫소리에는 걸리지 않는다
    expect(titles("ㅁㄴㅇㄹ")).toEqual([]);
  });
});

describe("고쳐서 찾기", () => {
  it("한/영 자판을 바꾸지 않고 친 글을 한글로 읽는다", () => {
    expect(fromQwerty("tkatjd")).toBe("삼성");
    expect(fromQwerty("tkatjdwjswk")).toBe("삼성전자");
    expect(fromQwerty("dusakfwjdtks")).toBe("연말정산");
    expect(fromQwerty("rhkwkd")).toBe("과장");
    expect(fromQwerty("dkswjs rkqt")).toBe("안전 값");
    for (const english of ["samsung", "kt", "hmm", "a", "5000", "삼성"]) expect(fromQwerty(english), english).toBeNull();
    expect(light.nearestEntries("tkatjdwjswk")).toMatchObject({ asked: "삼성전자", entries: [{ href: "/calc/samsung-bonus" }, { href: "/salary-db/samsung-electronics" }, {}] });
  });

  it("한두 낱자를 잘못 쳐도 이름을 찾는다", () => {
    expect(distance("삼셩전자", "삼성전자")).toBe(1);
    expect(distance("가", "나다라마바사")).toBe(4); // 넘으면 거기서 그만둔다
    for (const [typed, href] of [["삼셩전자", "/calc/samsung-bonus"], ["하이닉쓰", "/salary-db/sk-hynix"], ["간호시 연봉", "/job/nurse"], ["현대자동사 연봉", "/salary-db/hyundai"]] as const) {
      expect(light.searchEntries(typed, 3).filter((e) => e.href === href), typed).toEqual([]);
      expect(light.nearestEntries(typed).entries[0].href, typed).toBe(href);
    }
    expect(light.nearestEntries("홍길동상사").entries).toEqual([]);
    expect(light.nearestEntries("MSY_QA_NO_SEARCH_RESULT").entries).toEqual([]); // 브라우저 점검이 쓰는 말
  });

  it("없는 주소에서 가장 비슷한 쪽을 찾는다", () => {
    const first = (path: string) => light.entriesByPath(path)[0]?.href;
    expect(first("/salary-db/samsung-electronic")).toBe("/salary-db/samsung-electronics");
    expect(first("/salary-db/hyundai-motor")).toBe("/salary-db/hyundai");
    expect(first("/calc/samsung-bonuss/")).toBe("/calc/samsung-bonus");
    expect(first("/job/nurses?x=1")).toBe("/job/nurse");
    expect(first("/guides/year-end-tax")).toBe("/year-end-tax");
    expect(light.entriesByPath("/glossary/%ED%87%B4%EC%A7%81%EA%B8%88")[0].title).toMatch(/^퇴직금/);
    for (const nothing of ["/", "/nothing-here", "/zzz-not-a-page", "/wp-login.php", "/xyz.php", "/%E0%A4%A"]) expect(light.entriesByPath(nothing), nothing).toEqual([]);
  });
});

describe("금액이 곧 답", () => {
  it("숫자만 쳐도 연봉·월급으로 읽고, 연도는 읽지 않는다", () => {
    expect(amountAnswer("5000")).toMatchObject({ kind: "annual", manwon: 5000, entry: { href: "/salary/50000000" } });
    expect(amountAnswer("5,000")).toMatchObject({ kind: "annual", manwon: 5000 });
    expect(amountAnswer("300")).toMatchObject({ kind: "monthly", manwon: 300, entry: { href: "/monthly/3000000" } });
    expect(amountAnswer("50000000")).toMatchObject({ kind: "annual", manwon: 5000 });
    expect(amountAnswer("3000000")).toMatchObject({ kind: "monthly", manwon: 300 });
    expect(amountAnswer("연봉 5123")).toMatchObject({ kind: "annual", manwon: 5123, entry: { href: "/salary/51000000" } });
    for (const other of ["5", "50", "2026", "2027", "2035", "99999", "010", "삼성 5000"]) expect(amountAnswer(other), other).toBeNull();
  });

  it("맨 위 답은 결과 줄에 다시 나오지 않고, 세후 월급은 그 금액 쪽과 같은 식이다", () => {
    const look = lookUp("연봉 5000", light);
    expect(look.amount?.entry.href).toBe("/salary/50000000");
    expect(look.rows[0]).toBe(look.amount!.entry);
    expect(look.rows.filter((row) => row.href === "/salary/50000000")).toHaveLength(1);
    const body = readFileSync("src/components/header/SearchBody.tsx", "utf8");
    expect(body).toContain("200_000, 1, 0)");
    expect(readFileSync("src/app/salary/[amount]/page.tsx", "utf8")).toContain("calculateSalary2026(amount, 200000, 1, 0)");
    expect(calculateSalary2026(50_000_000, 200_000, 1, 0).netPay).toBeGreaterThan(3_000_000);
  });
});

describe("결과 묶기", () => {
  it("여섯 건 이상이고 갈래가 섞이면 갈래마다 묶되, 가장 잘 맞은 것이 맨 위다", () => {
    const look = lookUp("삼성", light);
    expect(look.groups.length).toBeGreaterThan(1);
    expect(look.rows[0].href).toBe(light.searchEntries("삼성", 1)[0].href);
    expect(look.rows).toHaveLength(10);
    for (const group of look.groups) for (const entry of group.entries) expect(entry.category).toBe(group.kind);
    expect(look.more).toBeGreaterThan(3); // 회사 목록에 더 있다
    expect(lookUp("간호사", light).groups).toHaveLength(1);
  });

  it("맞은 곳을 짚는다 — 이어 붙이면 언제나 원래 글이고, 별칭으로 찾은 것은 짚지 않는다", () => {
    expect(markSegments("SK하이닉스 성과급 계산기", "sk 하이")).toEqual([["SK하이", true], ["닉스 성과급 계산기", false]]);
    expect(markSegments("삼성전자 연봉", "삼서")).toEqual([["삼성", true], ["전자 연봉", false]]);
    expect(markSegments("현대자동차", "현댖")).toEqual([["현대자", true], ["동차", false]]);
    expect(markSegments("연봉 실수령액 계산기", "ㅅㅅㄹㅇ")).toEqual([["연봉 ", false], ["실수령액", true], [" 계산기", false]]);
    expect(markSegments("퇴직금 세금 계산기", "퇴직금 계산기").filter(([, hit]) => hit).map(([part]) => part)).toEqual(["퇴직금", "계산기"]);
    expect(markSegments("삼성전자", "삼전")).toEqual([["삼성전자", false]]);
    expect(hangulSpan("간단", "아")).toBeNull(); // 글자 가운데(ㅏㄴ)에는 걸리지 않는다
    for (const query of ["삼", "ㅅ", "연봉 5000", "sk", "퇴직금 세금", "%"]) {
      for (const entry of light.searchEntries(query, 10)) expect(markSegments(entry.title, query).map(([part]) => part).join("")).toBe(entry.title);
    }
  });
});

describe("최근에 찾은 것", () => {
  it("다섯 개까지, 방금 연 것이 맨 앞이고 같은 쪽은 한 번만", () => {
    let list = parseRecent([]);
    for (const n of [1, 2, 3, 4, 5, 6, 2]) list = withRecent(list, { title: `쪽 ${n}`, href: `/p${n}`, category: "도구" });
    expect(list.map((item) => item.href)).toEqual(["/p2", "/p6", "/p5", "/p4", "/p3"]);
    expect(list).toHaveLength(RECENT_LIMIT);
  });

  it("저장된 값을 믿지 않는다 — 다른 사이트 주소·깨진 값은 버린다", () => {
    const bad = [["x", "https://example.com", "회사"], ["x", "//example.com", "회사"], ["x", "/a?b=1", "회사"], ["", "/a", "회사"], ["x", "/a", "없는 갈래"], ["x"], null, 3, { title: "x", href: "/a" }, ["x", "javascript:alert(1)", "회사"], ["가".repeat(121), "/a", "회사"]];
    expect(parseRecent(bad)).toEqual([]);
    expect(parseRecent("[]")).toEqual([]);
    expect(parseRecent([["삼성전자", "/salary-db/samsung-electronics", "회사"], ["실수령액", "/glossary/실수령액", "용어"]])).toHaveLength(2);
  });
});

describe("방문자가 받는 목록", () => {
  it("자료에서 만든 목록과 같다 — 다르면 tsx scripts/gen-search-index.ts", () => {
    expect(readFileSync("src/lib/searchIndex.generated.json", "utf8").replace(/\r\n/g, "\n") === packSearchRows(searchIndex)).toBe(true);
    expect(light.searchList).toHaveLength(searchIndex.length);
    expect(light.searchList).toEqual(searchIndex.map((entry) => JSON.parse(JSON.stringify(entry))));
  });

  it("종전(gzip 547KB)의 다섯에 하나도 안 된다", () => {
    expect(gzipSync(readFileSync("src/lib/searchIndex.generated.json"), { level: 9 }).length).toBeLessThan(100 * 1024);
  });

  it("화면 코드는 무거운 원본(searchIndex.ts)을 부르지 않고, 목록은 typeof window 의 참 분기에서만 받는다", () => {
    const files = (readdirSync("src", { recursive: true, encoding: "utf8" }) as string[]).filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__") && !f.endsWith(".test.ts"));
    const users = files.filter((f) => /(?:from|import\()\s*"(?:@\/lib|\.)\/searchIndex"/.test(readFileSync(`src/${f}`, "utf8"))).map((f) => f.replace(/\\/g, "/")).sort();
    expect(users).toEqual(["app/calc/page.tsx"]); // 서버에서 그리는 계산기 목록
    expect(readFileSync("src/app/calc/page.tsx", "utf8")).not.toMatch(/^["']use client["']/m);
    for (const [file, target] of [["header/HeaderSearch.tsx", "./SearchBody"], ["header/SearchBody.tsx", "@/lib/searchLight"], ["header/SearchBody.tsx", "@/lib/searchIndexEn"]] as const) {
      const source = readFileSync(`src/components/${file}`, "utf8");
      expect(source).toContain(`typeof window !== "undefined" ? import("${target}")`);
      expect(source.split(`import("${target}")`).length - 1 - (source.match(new RegExp(`typeof import\\("${target.replace(/[./]/g, "\\$&")}"\\)`, "g"))?.length ?? 0)).toBe(1);
    }
  });

  it("회사와 직업은 답(금액)을 함께 보여 준다 — 그 쪽에 적힌 금액과 같다", () => {
    const pay = (href: string) => light.searchList.find((entry) => entry.href === href)?.pay;
    expect(pay("/salary-db/hanwha-ocean")).toBe("신입 5,500만원");
    expect(pay("/salary-db/kepco") ?? pay("/salary-db/korea-electric-power")).toMatch(/^초임 /);
    const companies = light.searchList.filter((entry) => entry.category === "회사");
    expect(companies.length).toBeGreaterThan(600); // 상세 쪽이 없는 상장사 200여 곳까지
    for (const entry of companies) expect(entry.pay, entry.title).toMatch(/^(?:신입|초임|평균) (?:\d+억(?: [\d,.]+만)?|[\d,.]+만)원$/);
    // 종전 직업 62곳은 그 쪽의 평균을, 정부 조사로 만든 직업 쪽은 그 쪽 첫 문장의 중위 연봉을 보여 준다(조사에는 평균이 없다). 장교만 '중위'가 계급으로 읽혀 '가운데'라고 적는다
    const surveyed = new Map(occupationPages.map((page) => [`/job/${page.slug}`, page]));
    for (const entry of light.searchList.filter((e) => /^\/job\/./.test(e.href))) {
      const page = surveyed.get(entry.href);
      expect(entry.pay, entry.title).toMatch(!page ? /^평균 / : page.slug === "army-officer" ? /^가운데 / : /^중위 /);
      if (page) expect(entry.pay, entry.title).toContain(formatManwonKorean(page.pay[1]));
    }
    // 기관별 연봉 쪽은 신입 초봉(그 쪽의 첫 숫자)
    for (const item of PUBLIC_INSTITUTIONS) expect(pay(publicInstitutionPath(item)), item.name).toBe(`초임 ${formatManwonKorean(Math.round(item.entry![0] / 10))}`);
  });
});
