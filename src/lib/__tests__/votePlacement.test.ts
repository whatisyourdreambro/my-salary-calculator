// 투표의 자리와 쓰기 쉬움 (2027-01-01) — 마지막 광고 아래에만, 쪽을 열 때는 서버에 묻지 않고, 손가락과 키보드와 낭독으로 쓸 수 있다.
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const place = vi.hoisted(() => ({ path: "/calc/samsung-bonus" }));
vi.mock("next/navigation", () => ({ usePathname: () => place.path, useSearchParams: () => new URLSearchParams() }));
// next/dynamic 은 시험에서 늦게 받으므로 그 자리에 바로 그린다
vi.mock("next/dynamic", () => ({ default: (load: () => Promise<unknown>) => () => createElement("i", { "data-lazy": /@\/components\/([\w/-]+)|components\/([\w/-]+)/.exec(String(load))?.slice(1).find(Boolean) ?? String(load) }) }));

import CompanyBelow from "@/app/salary-db/@below/[id]/page";
import CalcArticle, { CALC_ARTICLES, CALC_VOTES } from "@/components/CalcArticle";
import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import CompanyVote from "@/components/vote/CompanyVote";
import OpiVote from "@/components/vote/OpiVote";
import { companySalaryTableRow } from "@/data/publicEntryPay";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { parsePoll } from "@/lib/server/votePolls";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const code = (file: string) => read(file).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const css = read("src/components/vote/vote.css");
const modules = (html: string) => [...html.matchAll(/data-msy-module="([^"]+)"/g)].map((m) => m[1]);
const companies = companyRepository.getAll();
const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__")).map((f) => `src/${f.replace(/\\/g, "/")}`);
/** 이 글이 (주석 밖에) 든 파일 */
const sources = (text: string) => files.filter((file) => code(file).includes(text)).sort();
/** 그 파일이 곧바로 불러오는 것을 끝까지 따라간다 — 쪽이 함께 받는 파일들(type 만 부르는 것과 import() 로 나중에 받는 것은 뺀다) */
function loads(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const [, name] of code(file).matchAll(/^import\s(?!type\b)(?:[^"';]*?from\s+)?"@\/([^"]+)"/gm)) {
    const next = [".ts", ".tsx"].map((end) => `src/${name}${end}`).find((path) => files.includes(path));
    if (next) loads(next, seen);
  }
  return seen;
}

describe("자리", () => {
  it("삼성 성과급 계산기에서만, 긴 글 바로 위에 선다 — 그 글은 calc/layout 의 모든 광고 아래다(r5AfterAdsCalcLayout)", () => {
    expect(Object.keys(CALC_VOTES)).toEqual(["/calc/samsung-bonus"]);
    for (const path of [...Object.keys(CALC_ARTICLES), "/calc/samsung-bonus/", "/calc/samsung-display-bonus", "/calc"]) {
      place.path = path;
      const html = renderToStaticMarkup(createElement(CalcArticle));
      expect(html.match(/<i /g)?.length ?? 0, path).toBe(path.startsWith("/calc/samsung-bonus") ? 2 : CALC_ARTICLES[path] ? 1 : 0);
    }
    const source = code("src/components/CalcArticle.tsx");
    // 투표 조각을 못 받으면 투표만 빠진다 — 오류가 쪽 전체(광고까지)를 바꾸지 않는다
    expect(source).toContain('return <>{Vote && <IslandBoundary name="vote" fallback={null}><Vote /></IslandBoundary>}{Article && <Article />}</>;');
    // 다른 계산기에는 실리지 않는다
    expect(source).not.toMatch(/^import .*vote/m);
  });

  it("광고 묶음 바로 아래에서는 128px 떨어진다. 그 묶음에 아무것도 보이지 않는 동안에만 다가선다", () => {
    expect(css).toMatch(/\.ms-vote-first \{ margin-top: 8rem;/);
    expect(css).toMatch(/\.ms-vote-first\[data-snug\] \{ margin-top: 1rem; \}/);
    // data-snug 는 바로 위 상자의 높이가 0 일 때만 켜지고, 상자가 커지면 꺼진다(브라우저로는 scripts/qa-votes.mjs 가 본다)
    const vote = code("src/components/vote/OpiVote.tsx");
    expect(vote.match(/data-snug/g)).toHaveLength(1);
    expect(vote).toContain('me.toggleAttribute("data-snug", contentRect.height === 0)');
    expect(vote).toContain("me?.previousElementSibling");
    // 서버가 그린 화면에서는 늘 떨어져 있다
    expect(renderToStaticMarkup(createElement(OpiVote))).not.toContain("data-snug");
    // 바로 위 상자가 calc/layout 의 광고 묶음이고, 그 안에는 광고뿐이다
    const layout = code("src/app/calc/layout.tsx");
    const box = /<div className="max-w-4xl mx-auto [^"]*">([\s\S]*?)<\/div>/.exec(layout)![1];
    expect(box.replace(/responsive=\{\{[^}]*\}\}/, "").match(/<\w+/g)).toEqual(["<InArticleAd", "<CoupangBanner", "<HomeTopAd"]);
    expect(layout.indexOf(box)).toBeLessThan(layout.indexOf("<CalcArticle />"));
    expect(code("src/components/vote/OpiVote.tsx")).toContain('className="ms-vote-first max-w-4xl"');
  });

  it("회사 쪽 430곳 모두에서 비교 상자 바로 위, 직업 연봉 상자 아래에 한 번만 선다 — 광고와의 사이에 늘 다른 상자가 있다", async () => {
    const below = async (id: string) => modules(renderToStaticMarkup(await CompanyBelow({ params: Promise.resolve({ id }) })));
    for (const { id } of companies) {
      const list = await below(id);
      expect(list.slice(-2), id).toEqual(["vote", "company-after-ads"]);
      expect(list.filter((name) => name === "vote"), id).toHaveLength(1);
      expect(list.indexOf("job-related"), id).toBeGreaterThan(-1);
    }
    expect(await below("no-such-company")).not.toContain("vote");
    for (const path of ["/salary-db/compare/samsung-electronics-vs-sk-hynix", "/salary-db/listed/005930", "/salary-db"]) {
      expect(modules(renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path }))), path).not.toContain("vote");
    }
    // 그 조각은 회사 쪽의 모든 광고 아래에 있다
    const layout = code("src/app/salary-db/layout.tsx");
    expect(layout.lastIndexOf("{below}")).toBeGreaterThan(layout.lastIndexOf("<PageFooterAds"));
    expect(layout.slice(layout.lastIndexOf("{below}"))).not.toMatch(/<\w*Ads?\b|<CoupangBanner/);
  });

  it("쪽(page)과 광고 위의 조각에는 투표를 두지 않는다", () => {
    const users = (name: string) => sources(`components/vote/${name}"`);
    // 회사 쪽(@below/[id])만 CompanyVote 를 부른다 — 비교 쪽·상장사 쪽은 투표의 모양과 스크립트를 받지 않는다
    expect(users("OpiVote")).toEqual(["src/components/CalcArticle.tsx"]);
    expect(users("CompanyVote")).toEqual(["src/app/salary-db/@below/[id]/page.tsx"]);
    expect(users("PayBallot")).toEqual(["src/components/vote/CompanyVote.tsx"]);
    expect(users("VoteCard")).toEqual(["src/components/vote/CompanyVote.tsx", "src/components/vote/OpiVote.tsx"]);
    expect(users("Ballot")).toEqual(["src/components/vote/OpiVote.tsx", "src/components/vote/PayBallot.tsx"]);
    // 회사 쪽 스크립트에는 삼성 사업부와 답의 목록도, 표를 검사하는 서버의 일도 실리지 않는다
    const company = [...loads("src/components/vote/PayBallot.tsx")];
    expect(company).toEqual(expect.arrayContaining(["src/components/vote/Ballot.tsx", "src/lib/voteClient.ts", "src/lib/voteMemory.ts", "src/lib/voteWords.ts", "src/lib/voteContract.ts"]));
    expect(company.filter((file) => /^src\/(?:data|lib\/server)\//.test(file))).toEqual([]);
  });

  it("계산기에서 부문을 고르면 투표가 따라가고, 투표는 계산기를 움직이지 않는다", () => {
    const client = code("src/app/calc/samsung-bonus/Client.tsx");
    // DX부문의 묶음과 부문 단추(pickDx), DS부문 안의 사업부 단추. 계산기는 투표의 부문을 읽지 않는다
    expect(client.match(/opiGroup\.\w+/g)).toEqual(["opiGroup.set", "opiGroup.set"]);
    expect(client).toContain('else { setSelectedDivId(d.id); opiGroup.set("ds"); }');
    expect(client).toMatch(/const pickDx = [\s\S]{0,300}opiGroup\.set\(group \? \(group\.id as OpiGroupId\) : "ds"\)/);
  });
});

describe("묻는 때", () => {
  it("쪽을 그리고 여는 동안에는 서버에 묻지 않는다 — 묻는 것은 단추를 눌렀을 때뿐이다", () => {
    const fetching = vi.fn();
    vi.stubGlobal("fetch", fetching);
    renderToStaticMarkup(createElement(CompanyVote, { company: companies[0] }));
    vi.unstubAllGlobals();
    expect(fetching).not.toHaveBeenCalled();
    // 서버에 묻는 길은 voteClient 의 cast·look 뿐이고(voteClient.test.ts), 화면은 그것을 누르는 단추에서만 부른다
    expect(sources("VOTE_PATH")).toEqual(["src/lib/voteClient.ts", "src/lib/voteContract.ts"]);
    const calls = ["Ballot", "OpiVote", "PayBallot", "VoteCard", "CompanyVote"].flatMap((file) => [...code(`src/components/vote/${file}.tsx`).matchAll(/^.*\.(?:cast|look)\(.*$/gm)].map((m) => m[0].trim()));
    expect(calls).toEqual(["void vote.cast(answer);", expect.stringMatching(/<button type="button" onClick=\{\(\) => \{ pressed\.current = true; void vote\.look\(\); \}\}/), "if (voteFor(id).get().counts) void voteFor(next).look();"]);
    const ballot = code("src/components/vote/Ballot.tsx"), opi = code("src/components/vote/OpiVote.tsx");
    expect(ballot.match(/\bcast\(/g)).toHaveLength(3); // 정의, vote.cast, 누르는 단추 하나
    expect(ballot).toContain('onClick={({ currentTarget }) => cast(i + 1, currentTarget.querySelector(".ms-ballot-tile"))}');
    expect(opi.match(/\bchoose\(/g)).toHaveLength(2); // 정의와 누르는 단추 하나
    expect(opi).toContain("onClick={() => choose(item.id)}");
    expect(`${ballot}${opi}`.match(/useEffect\(/g)).toHaveLength(1);
  });
});

describe("쓰기 쉬움", () => {
  const company = companyRepository.getById("hanwha-ocean")!;
  const html = renderToStaticMarkup(createElement(CompanyVote, { company }));
  const words = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  it("위 연봉표와 같은 금액으로 묻고, 추정이면 추정이라고 한다", () => {
    const won = (rank: "entry" | "senior") => formatManwonKorean(Math.round(companySalaryTableRow(company, rank).total / 10_000));
    expect(words).toContain("이 연봉, 실제와 비슷한가요?");
    expect(words).toContain(`한화오션의 세전 총 연봉이 신입 ${won("entry")}, 6~10년차 ${won("senior")}으로 적혀 있습니다(모두 추정).`);
    // 표의 칸 이름과 같다 — 기본급이 아니라 성과급까지 넣은 총 연봉이다
    expect(read("src/components/CompanySalaryTable.tsx")).toContain(">총 연봉</th>");
    const kepco = renderToStaticMarkup(createElement(CompanyVote, { company: companyRepository.getById("kepco")! }));
    expect(kepco).toContain("(신입은 공시, 6~10년차는 추정)");
  });

  it("모든 회사의 투표 이름을 서버가 알아듣는다", () => {
    for (const { id } of companies) expect(parsePoll(`pay.${id}`), id).toMatchObject({ company: id });
  });

  it("답은 단추 셋이고, 물음이 이름이며, 결과는 낭독 구역 한 곳에서 말한다", () => {
    expect(html).toMatch(/^<aside data-msy-module="vote" aria-labelledby="pay-vote-title"/);
    expect(html).toContain('<h2 id="pay-vote-title"');
    expect(html).toContain('role="group" aria-labelledby="pay-vote-title"');
    expect(html.match(/<button type="button" class="ms-ballot-row" aria-pressed="false">/g)).toHaveLength(3);
    for (const answer of ["비슷해요", "실제보다 높아요", "실제보다 낮아요"]) expect(words).toContain(answer);
    expect(html.match(/role="status"/g)).toHaveLength(1);
    expect(html).not.toMatch(/role="alert"|aria-live/);
    expect(words).toContain("이름도 연봉도 묻지 않습니다. 방문자 투표이며 공시 자료가 아닙니다.");
    // 지어낸 사람 수를 보이지 않는다
    expect(words).not.toMatch(/\d명|올해|내년|—/);
    expect(html).not.toMatch(/<(?:input|textarea|form)\b/);
  });

  it("누르는 자리는 44px 이상이고, 누르기 전과 뒤의 줄 높이가 같고, 자리를 바꾸는 움직임이 없다", () => {
    const rem = (selector: string) => Number(new RegExp(`${selector.replace(/[.\-]/g, "\\$&")} \\{[^}]*min-height: ([\\d.]+)rem`).exec(css)![1]) * 16;
    expect(rem(".ms-ballot-row")).toBeGreaterThanOrEqual(44);
    expect(rem(".ms-ballot-peek")).toBe(44);
    expect(rem(".ms-ballot-sum")).toBe(rem(".ms-ballot-peek")); // 문장이 단추의 자리를 그대로 잇는다
    for (const [, what] of css.matchAll(/transition: ([^;]+);/g)) expect(what).not.toMatch(/\ball\b|width|height|margin|padding|\btop\b|\bleft\b/);
    // 막대의 길이는 숫자다 — translate 를 모르는 브라우저(Chrome 104 앞)에서는 모든 막대가 가득 차 보이므로 transform 으로 적는다
    expect(css).toMatch(/\.ms-ballot-row > i \{[^}]*transform: translateX\(calc\(\(var\(--v, 0\) - 1\) \* 100%\)\)/);
    expect(css).not.toMatch(/infinite|position: (?:fixed|sticky)/);
    expect(code("src/components/vote/OpiVote.tsx")).toContain("min-h-11");
  });
});
