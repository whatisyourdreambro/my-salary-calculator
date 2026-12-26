// 공포일 연습 — 가짜 2027 봉급표를 넣고 봉급표 네 쪽·군인 월급·실수령액 계산기(와 글)를 날짜별 상태마다 그려 본다.
//
// 고정하는 것:
//  (1) 어느 상태에서도 빈칸(⟦⟧)·NaN·undefined 가 화면에 나오지 않는다
//  (2) 봉급표가 공포되면 '예상'과 '공포되면 확정' 같은 말이 남지 않는다. 수당규정이 아직이면 그 부분만 '개정안'이라고 쓴다
//  (3) 표와 답의 숫자가 초안과 끝자리까지 같다 — 공포 전은 확인을 마친 초안에 찍힌 숫자, 공포 뒤는 초안을 쓴 계산 도구에
//      이 파일과 같은 가짜 표를 넣어 얻은 숫자다(fixtures/pay2027DraftFigures.json, 2026-12-26)
//  (4) 새 글은 모두 마지막 광고 아래에 있고, 광고 순서는 상태가 바뀌어도 그대로다
// 실제 자료가 들어와도 여기서는 늘 가짜 상태를 쓴다(pay2027States.fixture.ts).
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Metadata } from "next";
import figuresJson from "./fixtures/pay2027DraftFigures.json";
import { ALLOWANCE_FIXTURE, APPROVAL_FIXTURE, ENLISTED_RAISED, PAY_FIXTURE, buildMilitary2027Fixture, mockPayState, type PayState } from "./pay2027States.fixture";
import { PAY_2027_PAGES_PUBLISHED } from "@/config/siteDates";

vi.mock("next/navigation", () => ({ usePathname: () => "/civil-servant-pay-2027", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/AppLink", () => ({ default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const MockAd = () => createElement("div", { "data-test-ad": name });
    MockAd.displayName = `MockAd(${name})`;
    return MockAd;
  };
  return { HomeTopAd: ad("home-top"), CalcResultAd: ad("calc-result"), InArticleAd: ad("in-article"), GuideMidAd: ad("guide-mid"), MultiplexAd: ad("multiplex"), SidebarAd: ad("sidebar") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareButtons", () => ({
  default: (props: { title: string; description: string }) => createElement("div", { "data-share-text": `${props.title} ${props.description}` }),
}));

const CALC = "/calc/civil-servant-net-pay";
const PAGES = {
  "/civil-servant-pay-2027": () => import("@/app/civil-servant-pay-2027/page"),
  "/teacher-pay-2027": () => import("@/app/teacher-pay-2027/page"),
  "/police-pay-2027": () => import("@/app/police-pay-2027/page"),
  "/firefighter-pay-2027": () => import("@/app/firefighter-pay-2027/page"),
  "/military-pay-2026": () => import("@/app/military-pay-2026/page"),
  [CALC]: () => import("@/app/calc/civil-servant-net-pay/page"),
} as const;
type Path = keyof typeof PAGES;
const PATHS = Object.keys(PAGES) as Path[];
const PAY_PAGES: Path[] = PATHS.filter((path) => path !== "/military-pay-2026");

const STATES = {
  예상: {},
  "국무회의 의결": { approval: true },
  "봉급표만 공포": { pay: true, military: true },
  "모두 공포": { pay: true, military: true, allowance: true, approval: true },
  "모두 공포, 병 봉급도 인상": { pay: true, military: "enlisted", allowance: true },
  "봉급표 공포, 별표 13 은 아직": { pay: true },
  "수당규정까지 공포, 별표 13 은 아직": { pay: true, allowance: true },
} as const satisfies Record<string, PayState>;
type StateName = keyof typeof STATES;
const NAMES = Object.keys(STATES) as StateName[];
const PROMULGATED = NAMES.filter((name) => "pay" in STATES[name]);

interface Shot {
  html: string;
  /** 스크립트를 뺀 본문 */
  body: string;
  title: string;
  description: string;
  ads: string[];
  jsonLd: Record<string, unknown>[];
}

const shots = {} as Record<StateName, Record<Path, Shot>>;
/** /firefighter-pay-2026 의 수당 문단 — 2026 쪽 가운데 수당규정 칸을 보는 곳은 여기뿐이다 */
const fire2026 = {} as Record<StateName, string>;

const decode = (text: string) => text.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

const plain = (html: string) =>
  decode(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
      .replace(/<!--[\s\S]*?-->|<wbr\/?>/g, "")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();

/** 글자에서 숫자만 순서대로 — 초안의 숫자를 뽑은 규칙과 같다(표의 보이지 않는 제목은 뺀다) */
const figures = (html: string) =>
  (
    decode(
      html
        .replace(/<caption\b[^>]*>[\s\S]*?<\/caption>/g, "")
        .replace(/<!--[\s\S]*?-->|<wbr\/?>/g, "")
        .replace(/<\/?(?:a|strong|span|em|b)\b[^>]*>/g, "")
        .replace(/<[^>]+>/g, " "),
    ).match(/\d+(?:,\d{3})*(?:\.\d+)?/g) ?? []
  ).join(" ");

/** id 가 붙은 글 한 토막 — 네 쪽과 군인은 <section>, 계산기 글은 <h2> 부터 다음 <h2> 앞까지 */
function block(path: Path, body: string, id: string): string {
  const at = body.indexOf(`id="${id}"`);
  if (at < 0) return "";
  if (path !== CALC) return body.slice(body.indexOf(">", at) + 1, body.indexOf("</section>", at));
  const end = body.indexOf("</section>", at);
  const next = body.indexOf("<h2", at);
  return body.slice(body.lastIndexOf("<h2", at), next > 0 && next < end ? next : end);
}

async function shoot(state: PayState): Promise<Record<Path, Shot>> {
  mockPayState(state);
  const out = {} as Record<Path, Shot>;
  for (const path of PATHS) {
    const page = (await PAGES[path]()) as unknown as { default: () => unknown; metadata: Metadata };
    let html = renderToStaticMarkup(createElement(page.default as never));
    if (path === CALC) {
      // 글은 calc/layout.tsx 의 CalcArticle 이 모든 광고 아래에 붙인다
      const article = await import("@/components/calc-articles/civil-servant-net-pay");
      html += renderToStaticMarkup(createElement(article.default));
    }
    const { title } = page.metadata;
    const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    out[path] = {
      html,
      body,
      title: typeof title === "string" ? title : (title as { absolute: string }).absolute,
      description: page.metadata.description ?? "",
      ads: [...body.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]),
      jsonLd: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
        const parsed = JSON.parse(m[1]) as unknown;
        return (Array.isArray(parsed) ? parsed : [parsed]) as Record<string, unknown>[];
      }),
    };
  }
  return out;
}

beforeAll(async () => {
  for (const name of NAMES) {
    shots[name] = await shoot(STATES[name]);
    const page = (await import("@/app/firefighter-pay-2026/page")) as unknown as { default: () => unknown };
    fire2026[name] = plain(renderToStaticMarkup(createElement(page.default as never)));
  }
}, 120_000);

/** 화면 글자 + 제목·설명·공유 문구·구조화 데이터 */
const everything = (shot: Shot) =>
  [plain(shot.html), shot.title, shot.description, ...[...shot.html.matchAll(/data-share-text="([^"]*)"/g)].map((m) => m[1]), JSON.stringify(shot.jsonLd)].join("\n");

const faqOf = (shot: Shot) =>
  (shot.jsonLd.find((d) => d["@type"] === "FAQPage")?.mainEntity as { name: string; acceptedAnswer: { text: string } }[]).map((q) => ({
    q: q.name,
    a: q.acceptedAnswer.text,
  }));

describe.each(NAMES)("%s", (name) => {
  it.each(PATHS)("%s: 빈칸·NaN·undefined 가 없다", (path) => {
    expect(everything(shots[name][path])).not.toMatch(/⟦|⟧|NaN|undefined|Infinity|\[object/);
    expect(shots[name][path].body).not.toMatch(/>null</);
  });

  it.each(PATHS)("%s: 광고 순서가 공포 전과 같고, 새 글은 모두 마지막 광고 아래에 있다", (path) => {
    const shot = shots[name][path];
    expect(shot.ads).toEqual(shots.예상[path].ads);
    expect(shot.ads.length).toBeGreaterThanOrEqual(path === CALC ? 3 : 4); // 계산기의 네 번째 광고는 calc/layout.tsx 에 있다
    const edition = STATES[name] === STATES.예상 ? figuresJson.expected : figuresJson.confirmed;
    const ids = Object.keys(edition[path].blocks);
    // 군인 쪽은 본문 칼럼의 마지막 광고 아래다. 옆 칼럼(aside)은 PC 에서만 나란히 놓인다
    const column = path === "/military-pay-2026" ? shot.body.slice(0, shot.body.indexOf("<aside")) : shot.body;
    for (const id of ids) {
      if (id === "raise" && path === "/civil-servant-pay-2027" && !("pay" in STATES[name])) continue; // 공포 뒤에만 있는 글
      expect(shot.body.indexOf(`id="${id}"`), `${path}#${id}`).toBeGreaterThan(column.lastIndexOf("data-test-ad="));
      // 클래스 자리에 화면 글자가 들어가지 않았다(같은 이름의 지역 변수가 가린 적이 있다)
      expect(new RegExp(`<(?:section|h2) id="${id}"[^>]*class="([^"]*)"`).exec(shot.body)?.[1] ?? "", `${path}#${id}`).not.toMatch(/[가-힣]/);
    }
  });
});

describe("숫자가 초안과 끝자리까지 같다", () => {
  it.each([
    ["예상", "expected"],
    ["모두 공포", "confirmed"],
  ] as const)("%s", (name, edition) => {
    let compared = 0;
    for (const path of PATHS) {
      const shot = shots[name][path];
      const want = figuresJson[edition][path];
      for (const [id, numbers] of Object.entries(want.blocks)) {
        expect(figures(block(path, shot.body, id)), `${path}#${id}`).toBe(numbers);
        compared += numbers.split(" ").length;
      }
      const faq = new Map(faqOf(shot).map(({ q, a }) => [q, a]));
      for (const [question, numbers] of Object.entries(want.faq)) {
        expect(faq.has(question), `${path} | ${question}`).toBe(true);
        expect(figures(faq.get(question)!), `${path} | ${question}`).toBe(numbers);
        compared += numbers.split(" ").length;
      }
    }
    expect(compared).toBeGreaterThan(1200);
  });
});

describe("봉급표가 공포된 뒤", () => {
  // 그 달에 실제로 받을 돈은 사람마다 달라 계산기의 안내 한 줄에만 '예상액'이 남는다
  const CALC_NOTE = "일반 달의 예상액입니다";

  it.each(PROMULGATED)("%s: 봉급표 네 쪽과 계산기에 예상 문구가 남지 않는다", (name) => {
    for (const path of PAY_PAGES) {
      const text = everything(shots[name][path]).replaceAll(CALC_NOTE, "");
      expect(text, path).not.toMatch(/예상|전망|확정 전|공포되면 확정|공포로 확정|공포 전|아직|미리보기|1\.039|저연차 추가 인상·수당 미반영/);
    }
  });

  it.each(PROMULGATED.filter((name) => "military" in STATES[name]))("%s: 군인 월급도 확정 문구다", (name) => {
    const shot = shots[name]["/military-pay-2026"];
    // '전역 시 예상 수령액'은 장병내일준비적금 계산기의 이름이다
    const text = everything(shot).replaceAll("전역 시 예상 수령액", "");
    expect(text).not.toMatch(/예상|확정 전|공포되면 확정|공포로 확정됩니다|아직/);
    expect(shot.title).toMatch(/^2027 군인 월급표/);
    expect(plain(shot.body)).toContain("2027.1.5 공포");
    expect(plain(shot.body)).toContain("2027년 군인 봉급표 전체");
  });

  it.each(PROMULGATED)("%s: 전 호봉 표를 '맨 아래'라고 하지 않는다 — 그 아래에 세후 글이 이어진다", (name) => {
    for (const path of PAY_PAGES.filter((p) => p !== CALC)) {
      const shot = shots[name][path];
      expect(everything(shot), path).toContain("전체표");
      expect(everything(shot), path).not.toMatch(/맨 아래/);
    }
  });

  it("6급 1호봉과 10호봉이 똑같이 올랐으면 같은 숫자를 두 번 읽히지 않는다", async () => {
    const grade6 = PAY_FIXTURE.general.map((row) => (row[0] === 1 ? row.map((pay, column) => (column === 4 ? 2_482_700 : pay)) : row)); // 2,389,500 × 1.039
    mockPayState({ pay: true });
    vi.doMock("@/lib/payTablesFull2027", async (importOriginal) => ({
      ...(await importOriginal<typeof import("@/lib/payTablesFull2027")>()),
      PAY_FULL_2027: { ...PAY_FIXTURE, general: grade6 },
      PAY_2027_CONFIRMED: true,
    }));
    const { default: PaySections } = await import("@/app/civil-servant-pay-2027/PaySections");
    const text = plain(renderToStaticMarkup(createElement(PaySections as never)));
    expect(text).toContain("6급은 1호봉과 10호봉 모두 3.9% 올랐습니다");
    expect(plain(shots["모두 공포"]["/civil-servant-pay-2027"].body)).toMatch(/6급은 1호봉이 [\d.]+%, 10호봉이 [\d.]+% 올랐습니다/);
  });

  it("제목과 설명에 확정과 대표 금액이 들어간다", () => {
    const entry = PAY_FIXTURE.general[0][1]!.toLocaleString("ko-KR");
    const teacher = PAY_FIXTURE.teacher.find(([hobong]) => hobong === 9)![1].toLocaleString("ko-KR");
    const all = shots["모두 공포"];
    for (const path of PAY_PAGES.filter((p) => p !== CALC)) {
      expect(all[path].title, path).toContain("봉급표 확정");
      expect(all[path].description, path).toContain("확정됐습니다");
      expect(all[path].description, path).toContain(`${path === "/teacher-pay-2027" ? teacher : entry}원`);
    }
    expect(plain(all[CALC].body)).toContain(`2027년 9급 1호봉`);
    expect(plain(all[CALC].body)).toContain(`${entry}원`);
  });

  it("2026년과 견준 금액은 두 해의 표에서 셈한다 — 계산기", () => {
    const text = plain(shots["모두 공포"][CALC].body);
    expect(text).toContain("2026년보다 얼마 늘었나");
    expect(text).toContain("2026년 봉급 2,133,000원 2026년 월 실수령액 2,218,140원 2027년에 늘어난 실수령액 +81,300원");
    expect(text).not.toContain("2027 미리보기");
    expect(plain(shots.예상[CALC].body)).toContain("2027 미리보기 (확정 아님)");
  });
});

describe("수당규정이 공포되기 전과 뒤", () => {
  /** 개정안에 따라 금액이 달라지는 글 */
  const DEPENDS: [Path, string][] = [
    ["/civil-servant-pay-2027", "overtime"],
    ["/teacher-pay-2027", "net-table"],
    ["/police-pay-2027", "police-overtime"],
    ["/police-pay-2027", "police-investigation"],
    ["/firefighter-pay-2027", "fire-net"],
    ["/firefighter-pay-2027", "fire-shift"],
    ["/military-pay-2026", "draft-allowances"],
  ];

  it("봉급표만 공포됐을 때는 '개정안'이라고 밝히고, 두 규정이 모두 공포되면 개정안이라는 말이 없다", () => {
    for (const [path, id] of DEPENDS) {
      expect(plain(block(path, shots["봉급표만 공포"][path].body, id)), `${path}#${id}`).toContain("개정안");
      expect(plain(block(path, shots["모두 공포"][path].body, id)), `${path}#${id}`).not.toContain("개정안");
    }
    // 네 쪽 본문도, 다른 쪽으로 가는 카드의 설명(RelatedCalculators)도 마찬가지다
    for (const path of PAY_PAGES) expect(plain(shots["모두 공포"][path].body), path).not.toMatch(/개정안|예고한|최종 (?:금액|내용)은 공포된/);
  });

  it("2026 소방 봉급표의 수당 문단도 수당규정이 공포된 날부터 '올랐습니다'로 바뀐다", () => {
    for (const name of NAMES) {
      const decreed = "allowance" in STATES[name];
      expect(fire2026[name], name).toContain(decreed ? `월 2만원에서 3만원으로 올랐습니다(${ALLOWANCE_FIXTURE.basis})` : "최종 금액은 공포된 규정으로 확인하세요");
      if (decreed) expect(fire2026[name], name).not.toContain("개정안");
    }
  });

  it("별표 13 이 늦어도 군인 쪽의 수당 글은 수당규정을 따라 바뀌고, 단가는 어느 해 금액인지 밝힌다", () => {
    const late = shots["수당규정까지 공포, 별표 13 은 아직"]["/military-pay-2026"].body;
    const allowances = plain(block("/military-pay-2026", late, "draft-allowances"));
    expect(allowances).toContain("17만5,000원으로 올랐습니다");
    expect(allowances).toContain("2026년 1시간 단가는 하사 10,883원");
    expect(allowances).not.toMatch(/개정안|공포돼야/);
    expect(plain(block("/military-pay-2026", late, "raise"))).not.toContain("개정안");
    expect(plain(block("/military-pay-2026", shots["모두 공포"]["/military-pay-2026"].body, "draft-allowances"))).toContain("2027년 1시간 단가는 하사");
  });

  it("세후 금액은 시행 중인 수당으로만 셈한다", () => {
    const fire = (name: StateName) => plain(block("/firefighter-pay-2027", shots[name]["/firefighter-pay-2027"].body, "fire-net"));
    expect(fire("봉급표만 공포")).toContain("위험근무 8만원과 화재진화 8만원");
    expect(fire("모두 공포")).toContain("위험근무수당 9만원과 화재진화수당 12만원");
  });

  it("각주의 근거가 공포된 대통령령으로 바뀐다", () => {
    expect(plain(shots["봉급표만 공포"][CALC].body)).toContain("공무원수당 등에 관한 규정(대통령령 제36728호)");
    expect(plain(shots["모두 공포"][CALC].body)).toContain(`공무원수당 등에 관한 규정(${ALLOWANCE_FIXTURE.basis})`);
  });
});

describe("국무회의 의결일부터 공포일까지", () => {
  it("일반직 쪽의 제목과 첫 답이 의결로 바뀌고, 표는 계속 예상이다", () => {
    const shot = shots["국무회의 의결"]["/civil-servant-pay-2027"];
    expect(shot.title).toContain("3.9% 인상 의결");
    expect(faqOf(shot)[0].a).toContain(`${APPROVAL_FIXTURE.date} 국무회의를 통과했습니다`);
    expect(plain(shot.body)).toContain("국무회의 의결 완료 — 공포 전");
    expect(plain(block("/civil-servant-pay-2027", shot.body, "net-table"))).toContain("예상");
    expect(everything(shot)).not.toMatch(/봉급표 확정|확정됐습니다/);
  });

  it("초임 보수 표의 마지막 칸은 발표된 인상률로 셈해 아래 문단과 같은 금액이다", () => {
    const text = plain(block("/civil-servant-pay-2027", shots["국무회의 의결"]["/civil-servant-pay-2027"].body, "three-million"));
    const raised = (Math.round((2_133_000 * (1 + APPROVAL_FIXTURE.entryRate)) / 100) * 100).toLocaleString("ko-KR");
    expect(text).toContain("2027년 3.9% 인상 2027년 6.6% 인상");
    expect(text).toContain(`봉급 2,133,000 2,216,000 ${raised}`);
    expect(text).toContain(`9급 1호봉은 약 ${raised}원이 됩니다`);
    expect(text).not.toContain("목표에 맞춘");
  });

  it("교사·경찰·소방의 첫 답도 의결일을 말하고 '국무회의 의결을 거쳐'라는 지난 말이 없다", () => {
    for (const path of ["/teacher-pay-2027", "/police-pay-2027", "/firefighter-pay-2027"] as const) {
      const first = faqOf(shots["국무회의 의결"][path])[0].a;
      expect(first, path).toContain(APPROVAL_FIXTURE.date);
      expect(first, path).not.toMatch(/의결을 거쳐|의결과 공포를 거쳐야/);
      expect(first, path).toContain("공포되면 확정됩니다");
    }
  });

  it("공포된 뒤에는 의결 문구가 나오지 않고 9급 초임 보수만 발표 숫자를 쓴다", () => {
    const shot = shots["모두 공포"]["/civil-servant-pay-2027"];
    expect(shot.title).toContain("봉급표 확정");
    expect(plain(shot.body)).not.toContain("공포 전");
    expect(plain(block("/civil-servant-pay-2027", shot.body, "three-million"))).toContain("인사혁신처가 밝힌 2027년 9급 1호봉 보수는 연 3,601만원(월평균 300만원)");
    // 보도자료 숫자를 넣지 않았으면 봉급표로 셈한 값을 쓰고 '인사혁신처가 밝힌'이라고 하지 않는다
    const own = plain(block("/civil-servant-pay-2027", shots["모두 공포, 병 봉급도 인상"]["/civil-servant-pay-2027"].body, "three-million"));
    expect(own).toContain("2027년 9급 1호봉 보수는 연 3,561만원(월평균 297만원)");
    expect(own).not.toContain("인사혁신처가 밝힌 2027년");
  });
});

describe("병 봉급 네 칸", () => {
  const text = (name: StateName) => plain(shots[name]["/military-pay-2026"].body);

  it("별표 13 에서 읽는다 — 오른 표면 오른 금액, 같은 표면 2026년과 같다고 쓴다", () => {
    for (const pay of Object.values(ENLISTED_RAISED)) expect(text("모두 공포, 병 봉급도 인상")).toContain(`${pay.toLocaleString("ko-KR")}원`);
    expect(text("모두 공포, 병 봉급도 인상")).not.toContain("2026년과 같음");
    expect(text("모두 공포, 병 봉급도 인상")).toContain("병장 월 봉급 155.85만원");
    expect(text("모두 공포")).toContain("2026년과 같음");
    expect(text("모두 공포")).toContain("병장 월 봉급 150만원");
  });

  it("계산기의 병사도 같은 표를 쓰고, 별표 13 이 아직이면 2026년 봉급이라고 밝힌다", async () => {
    mockPayState(STATES["모두 공포, 병 봉급도 인상"]);
    const raised = await import("@/lib/civilServantNetPay");
    expect(raised.CIVIL_RANKS.soldier.map((_, rank) => raised.civilPayOf("soldier", rank, 0, 2027))).toEqual(Object.values(ENLISTED_RAISED));
    mockPayState(STATES["봉급표 공포, 별표 13 은 아직"]);
    const Client = (await import("@/app/calc/civil-servant-net-pay/Client")).default;
    const html = renderToStaticMarkup(createElement(Client, { initialKind: "soldier" }));
    expect(html).toContain("병장 · 2026년 봉급 (전액 비과세)");
    expect(html).toContain("1,500,000원");
  });
});

describe("계산기 — 첫 광고 위의 크기", () => {
  it("입력 칸과 결과 줄의 수가 공포 전과 같다", () => {
    const parts = (name: StateName) => {
      const { body } = shots[name][CALC];
      return ["data-civ-row=", 'data-civ-slot=""', 'data-civ-result-row=""', 'id="civ-month"'].map((mark) => body.split(mark).length - 1);
    };
    for (const name of NAMES) expect(parts(name), name).toEqual(parts("예상"));
    expect(parts("예상")).toEqual([4, 10, 8, 1]);
  });
});

describe("날짜와 구조화 데이터", () => {
  it("공포 전에는 Dataset 이 없고, 공포 뒤에는 확인일과 원문 주소가 붙는다", () => {
    for (const path of PAY_PAGES.filter((p) => p !== CALC)) {
      expect(shots.예상[path].jsonLd.some((d) => d["@type"] === "Dataset"), path).toBe(false);
      const dataset = shots["모두 공포"][path].jsonLd.find((d) => d["@type"] === "Dataset");
      expect(String(dataset?.dateModified), path).toContain(PAY_FIXTURE.checked);
    }
    expect(String(shots.예상["/teacher-pay-2027"].jsonLd.find((d) => d["@type"] === "Article")?.dateModified)).toContain(PAY_2027_PAGES_PUBLISHED);
  });

  it("가짜 표는 실제 자료의 점검 규칙을 통과하는 모양이다", async () => {
    const { validatePayFull2027 } = await vi.importActual<typeof import("@/lib/payTablesFull2027")>("@/lib/payTablesFull2027");
    expect(validatePayFull2027(PAY_FIXTURE)).toEqual([]);
    expect(buildMilitary2027Fixture().grid).toHaveLength(27);
  });
});
