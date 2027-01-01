// 1/1 요율 전환 때 포인터(src/config/currentRates.ts)를 따라 연도 표기가 함께 바뀌어야 하는 표면 목록
// (2026-09-25 N3 리뷰 반영 — 회사 상세·상장사 FAQ·/widget/bonus·임베드 스니펫·성과급 계산기 출처 문장 등).
// currentRates.test.ts(오늘 = 종전 2026 리터럴 그대로)와 currentRatesDryRun2027.test.ts(포인터 2027 모킹)가
// 같은 목록을 쓴다 — 표면을 추가할 때 이 파일 한 곳만 고치면 두 테스트가 함께 지킨다.
// 테스트 파일(*.test.ts)이 아니라 vitest 가 직접 돌리지 않는다. 광고·링크·next 모킹은 호출하는 테스트가 한다.
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { listedCohort } from "@/lib/salary-data/dartLite";

export interface RateYearSurface {
  id: string;
  /** 렌더된 HTML(React 텍스트 구분 주석 제거) 또는 문자열 */
  load: () => Promise<string>;
  /** 연도 y 에서 들어 있어야 하는 문장 */
  expected: (y: number) => string[];
}

const strip = (html: string) => html.replaceAll("<!-- -->", "");
const render = (C: unknown, props: Record<string, unknown> = {}) =>
  strip(renderToStaticMarkup(createElement(C as ComponentType<Record<string, unknown>>, props)));

/** /calc/*-bonus 출처 푸터 — 앞 문장과의 띄어쓰기까지 확인 (줄 머리 {" "} 회귀 방지) */
const BONUS_FOOTERS: Array<[string, () => Promise<{ default: unknown }>, (y: number) => string]> = [
  ["celltrion", () => import("@/app/calc/celltrion-bonus/page"), (y) => `보도. ${y} 세법(소득세율·4대보험 요율) 반영.`],
  ["doosan-enerbility", () => import("@/app/calc/doosan-enerbility-bonus/page"), (y) => `1억원). ${y}년 세법(소득세율·4대보험 요율) 반영.`],
  ["gs-caltex", () => import("@/app/calc/gs-caltex-bonus/page"), (y) => `기준). ${y} 세법 반영.`],
  ["hanwha-aerospace", () => import("@/app/calc/hanwha-aerospace-bonus/page"), (y) => `교차 확인). ${y} 세법 반영.`],
  ["hd-hyundai", () => import("@/app/calc/hd-hyundai-bonus/page"), (y) => `전자신문 2026-12-17. ${y} 세법 반영.`],
  ["hyundai-mobis", () => import("@/app/calc/hyundai-mobis-bonus/page"), (y) => `2026-03-09). ${y} 세법 반영.`],
  ["hyundai-rotem", () => import("@/app/calc/hyundai-rotem-bonus/page"), (y) => `갈등 보도). ${y} 세법 반영.`],
  ["kakao", () => import("@/app/calc/kakao-bonus/page"), (y) => `보도(서울경제). ${y} 세법 반영.`],
  ["kepco", () => import("@/app/calc/kepco-bonus/page"), (y) => `2026-05-06 인용). ${y} 세법 반영.`],
  ["kia", () => import("@/app/calc/kia-bonus/page"), (y) => `삼프로TV). ${y} 세법 반영.`],
  ["lg-chem", () => import("@/app/calc/lg-chem-bonus/page"), (y) => `디지털타임스 2026-02-02 보도. ${y} 세법 반영.`],
  ["lg-display", () => import("@/app/calc/lg-display-bonus/page"), (y) => `FY2025 사업보고서(DART). ${y}년 세법(소득세율·4대보험 요율) 반영.`],
  ["lg-energy", () => import("@/app/calc/lg-energy-bonus/page"), (y) => `리포트 2026-05. ${y} 세법 반영.`],
  ["naver", () => import("@/app/calc/naver-bonus/page"), (y) => `RSU 분석. ${y} 세법 반영.`],
  ["posco", () => import("@/app/calc/posco-bonus/page"), (y) => `포스코 사업보고서. ${y} 세법 반영.`],
  ["s-oil", () => import("@/app/calc/s-oil-bonus/page"), (y) => `5,404만원). ${y}년 세법(소득세율·4대보험 요율) 반영.`],
  ["samsung-biologics", () => import("@/app/calc/samsung-biologics-bonus/page"), (y) => `DART 인용). ${y} 세법 반영.`],
  ["samsung-display", () => import("@/app/calc/samsung-display-bonus/page"), (y) => `2026-12-22 보도. ${y} 세법 반영.`],
  ["samsung-sdi", () => import("@/app/calc/samsung-sdi-bonus/page"), (y) => `분기 실적. ${y} 세법 반영.`],
  ["sk-hynix", () => import("@/app/calc/sk-hynix-bonus/page"), (y) => `근거로 합니다. ${y}년 세법(소득세율· 4대보험 요율)을 반영했습니다.`],
  ["sk-innovation", () => import("@/app/calc/sk-innovation-bonus/page"), (y) => `2026-03-16 제출). ${y}년 세법(소득세율·4대보험 요율) 반영.`],
];

const companies = companyRepository.getAll();
const disclosedCompany = companies.find((c) => c.disclosed)!;
const plainCompany = companies.find((c) => !c.disclosed)!;
const listed = listedCohort[0];

export const RATE_YEAR_SURFACES: RateYearSurface[] = [
  {
    id: "회사 상세 FAQ (공시 보유)",
    load: async () => JSON.stringify((await import("@/lib/companyFaqItems")).buildCompanyFaq(disclosedCompany)),
    expected: (y) => [`연봉 실수령액 계산기와 같은 ${y}년 세법·4대보험 요율에 본인 1명·비과세 식대 월 20만원을 적용했습니다.`],
  },
  {
    id: "회사 상세 FAQ (공시 없음)",
    load: async () => JSON.stringify((await import("@/lib/companyFaqItems")).buildCompanyFaq(plainCompany)),
    expected: (y) => [`연봉 실수령액 계산기와 같은 ${y}년 세법·4대보험 요율에 본인 1명·비과세 식대 월 20만원을 적용했습니다.`],
  },
  {
    id: "회사 상세 실수령 표 제목",
    load: async () => render((await import("@/components/CompanySalaryTable")).default, { company: disclosedCompany }),
    expected: (y) => [`${disclosedCompany.name.ko} 직급별 연봉 · 실수령액 (${y} 세법 기준)`],
  },
  {
    id: `상장사 lite /salary-db/listed/${listed.stockCode} 요약·산출 기준`,
    load: async () => strip(renderToStaticMarkup(await (await import("@/app/salary-db/listed/[stockCode]/page")).default({ params: Promise.resolve({ stockCode: listed.stockCode }) }))),
    // 2026-12-26 첫 표가 연차별 연봉과 세후 월급으로 바뀌었다 — 제목의 해와 세후의 요율 연도가 함께 넘어간다
    expected: (y) => [`${listed.nameKo} 연봉 ${y}`, `세후는 ${y}년 요율, 본인 1명, 비과세 월 20만원으로 셈했습니다.`],
  },
  {
    id: "업종 순위 /salary-db/listed/industry/securities h1·광고 아래 세후 월급",
    load: async () => {
      const params = () => ({ params: Promise.resolve({ industryId: "securities" }) });
      const page = await (await import("@/app/salary-db/listed/industry/[industryId]/page")).default(params());
      const below = await (await import("@/app/salary-db/@below/listed/industry/[industryId]/page")).default(params());
      return strip(renderToStaticMarkup(page) + renderToStaticMarkup(createElement("div", null, below)));
    },
    expected: (y) => [`증권사 연봉 순위 ${y}</h1>`, `${y}년 요율로 셈한 세후 월급입니다.`],
  },
  {
    // 2026-12-26 — 정부 조사로 만든 직업 쪽 112개의 세후 기준(직장인·공무원)과 직업별 연봉 순위. 112쪽 전부는 y27OccupationsRates2027.test.ts
    id: "/job 순위와 /job/bus-driver·/job/correctional-officer",
    load: async () => {
      const { default: JobPage } = await import("@/app/job/[slug]/page");
      const pages = await Promise.all(["bus-driver", "correctional-officer"].map((slug) => JobPage({ params: Promise.resolve({ slug }) })));
      return render((await import("@/app/job/page")).default) + pages.map((page) => strip(renderToStaticMarkup(page))).join("");
    },
    expected: (y) => [`직업별 연봉 순위 ${y}</h1>`, `직장인으로 보고 ${y}년 요율로 셈했습니다`, `공무원연금 기여금 9%, ${y}년 건강보험료와 소득세를 뺀 값입니다`],
  },
  {
    id: "/widget/bonus",
    load: async () => (await (await import("@/app/widget/bonus/route")).GET()).text(),
    expected: (y) => [
      `<title>${y} 성과급 실수령액 계산기 — 머니샐러리</title>`,
      `<p class="title">🎁 ${y} 성과급 <span>세후 실수령</span> 계산기</p>`,
      `<p class="note">${y}년 세법 기준 추정치입니다.`,
    ],
  },
  {
    // 2026-11-15 app-data-pages-b05-F03: 퇴직금 위젯 제목도 포인터 파생(오늘 렌더 결과는 종전 리터럴과 같다)
    id: "/widget/severance",
    load: async () => (await (await import("@/app/widget/severance/route")).GET()).text(),
    expected: (y) => [
      `<title>${y} 퇴직금 계산기 — 머니샐러리</title>`,
      `<p class="title">🏦 ${y} <span>퇴직금</span> 계산기</p>`,
    ],
  },
  {
    id: "/embed 연봉·성과급·퇴직금 스니펫",
    load: async () =>
      JSON.stringify(
        (await import("@/app/embed/widgets")).EMBED_WIDGETS.filter(
          (w) => w.id === "salary" || w.id === "bonus" || w.id === "severance",
        ),
      ),
    expected: (y) => [
      `title=\\"${y} 연봉 실수령액 계산기\\"`,
      `>${y} 연봉 실수령액 계산기 by 머니샐러리</a>`,
      `${y}년 세법(4대보험 요율·간이세액) 기준, 부양가족 1인`,
      `title=\\"${y} 성과급 실수령액 계산기\\"`,
      `>${y} 성과급 계산기 by 머니샐러리</a>`,
      `${y}년 세법 한계세율 기준 — 성과급이`,
      `title=\\"${y} 퇴직금 계산기\\"`,
      `>${y} 퇴직금 계산기 by 머니샐러리</a>`,
    ],
  },
  {
    id: "/calc/holiday-bonus 본문 안내",
    load: async () => render((await import("@/app/calc/holiday-bonus/page")).default),
    expected: (y) => [`본 계산은 단일 직장 근로자 기준 ${y}년 세법으로 추정한 값입니다.`],
  },
  {
    id: "/calc/bonus-calculators 요약·카드·FAQ",
    load: async () => render((await import("@/app/calc/bonus-calculators/page")).default),
    expected: (y) => [
      `회사별 최신 지급률과 ${y}년 세법을 반영한 전용 계산기에서 본인 연봉만 입력하면`,
      `연봉+성과급 금액만 입력 — ${y} 세법 세후 실수령`,
      `동일한 ${y}년 세법 기준으로 세후 실수령액이 나옵니다.`,
    ],
  },
  {
    id: "/calc/offer-compare FAQ",
    load: async () => render((await import("@/app/calc/offer-compare/page")).default),
    expected: (y) => [`이 비교기는 ${y}년 4대보험 요율과 근로소득 간이세액표(2026년 3월 1일 지급분부터)로 월 실수령을 계산하는 비교용 모델입니다.`],
  },
  {
    // 2026-12-26 쪽이 '연봉 인상률 2027'을 다루면서 2026 고정에서 포인터로 옮겼다 — 안내 상자와 표 설명의 해
    id: "/salary-raise-2026 계산 기준 안내·세후 표",
    load: async () => render((await import("@/app/salary-raise-2026/page")).default),
    expected: (y) => [`세후 금액은 ${y}년 4대보험 요율과 간이세액표로 셈했습니다`, `${y}년 요율, 본인 1인, 비과세 식대 월 20만원으로 계산했습니다.`],
  },
  {
    id: "/salary-db/ranking h1·홈 계산기 카드·광고 아래 세후 월급",
    load: async () =>
      render((await import("@/app/salary-db/ranking/page")).default) + render((await import("@/app/salary-db/@below/ranking/page")).default),
    expected: (y) => [`<span class="text-electric">${y}</span></h1>`, `${y} 세법 기준 5초 계산`, `열두 달로 나눠 ${y}년 요율로 셈했습니다.`],
  },
  {
    // 2026-12-26 초봉 통계 쪽 — 금액의 해는 글과 표에 따로 적혀 있고, 제목의 해와 세후 월급만 포인터를 따른다
    id: "/new-employee-2026 제목·h1·세후 월급의 요율",
    load: async () => {
      const page = await import("@/app/new-employee-2026/page");
      return `${JSON.stringify(page.metadata.title)}${render(page.default)}`;
    },
    expected: (y) => [`중소기업·중견기업·대기업 초봉 ${y} — 대졸·초대졸·고졸`, `신입 초봉 평균 <span class="text-electric">${y}</span></h1>`, `세후 월급은 ${y}년 요율, 본인 1명, 비과세 식대 월 20만원으로 셈한 머니샐러리의 계산입니다.`],
  },
  {
    id: "연봉 통계 가이드 세 편의 세후 월급(본문과 광고 아래 보강)",
    load: async () => {
      const [{ koGuides }, { guideSupplements }] = await Promise.all([import("@/lib/guidesContent"), import("@/lib/guides/supplements")]);
      return ["big-corp-vs-mid-2026", "career-change-mid-level", "industry-best-jobs-2026"]
        .map((slug) => `[${slug}]${koGuides.find((g) => g.slug === slug)!.content}[${slug} 보강]${guideSupplements[slug]}`)
        .join("");
    },
    expected: (y) => [
      `표의 세후는 모두 월급이고, ${y}년 요율, 본인 1명, 비과세 식대 월 20만원으로 셈했습니다.`,
      `세후 월급은 ${y}년 요율, 본인 1명, 비과세 식대 월 20만원으로 셈한 머니샐러리의 계산입니다.`,
    ],
  },
  {
    id: "/career-stages-2026 세후 월급 조건(표 아래·질문답변)",
    load: async () => render((await import("@/app/career-stages-2026/page")).default),
    expected: (y) => [`세후 월급은 연봉이 그 금액일 때의 실수령액입니다(비과세 식대 월 20만원 포함, 부양가족 본인 1명, ${y}년 요율).`],
  },
  {
    id: "/tools/finance/bonus 배지",
    load: async () => render((await import("@/app/tools/finance/bonus/page")).default),
    expected: (y) => [` ${y} 기준 · 성과급 연간 간이 추정`],
  },
  {
    // 2026-11-01 B17(런북 P-3): 삼성 계산(model.ts 기본 요율)이 포인터를 따르게 되면서 공제 행 요율 라벨도 CURRENT_RATE_LABELS 파생.
    // 건강보험 3.595% 는 2027 동결이라, 고용보험은 2027 미확정이라 두 해를 가르는 연금·장기요양 라벨만 본다.
    id: "/calc/samsung-bonus 공제 항목 상세 요율 라벨",
    load: async () => render((await import("@/app/calc/samsung-bonus/Client")).default),
    expected: (y) =>
      y === 2026
        ? ["국민연금 (4.75% · 기준소득월액 상한 적용)", "장기요양 (건강보험의 13.14%)"]
        : ["국민연금 (5.0% · 기준소득월액 상한 적용)", "장기요양 (건강보험의 13.9%)"],
  },
  {
    // 2026-12-26 제목의 해만 요율 연도를 따른다 — 금액의 해는 자료(officialEntryPay)에서 나온다
    id: "/new-employee-salary-2026 제목·h1",
    load: async () => {
      const page = await import("@/app/new-employee-salary-2026/page");
      return `${(page.metadata.title as { absolute: string }).absolute} ${render(page.default)}`;
    },
    expected: (y) => [`대기업 신입 초봉 순위 ${y} — 회사가 직접 밝힌 `, `신입 초봉 순위 <span class="text-electric">${y}</span></h1>`],
  },
  {
    id: "/pro/career-planner FAQ",
    load: async () => render((await import("@/app/pro/career-planner/page")).default),
    expected: (y) => [`머니샐러리 홈의 연봉 계산기에서 ${y}년 세법 기준으로 확인하세요.`],
  },
  {
    id: "공공기관 연봉 비교 기준 문장",
    load: async () => render((await import("@/app/public-institutions/PublicInstitutionSalaryClient")).default),
    expected: (y) => [`${y}년 일반 근로자 공제 모형과 국민연금 2026년 7월 이후 상·하한을 사용합니다.`],
  },
  {
    id: "홈 계산기 로딩 화면",
    load: async () => render((await import("@/components/LoadingInterstitial")).default, { isOpen: true, onClose() {} }),
    expected: (y) => [`${y}년 세법 기준으로 계산 중입니다...`, `${y}년 소득세율 및 4대보험료 적용 중`],
  },
  {
    id: "/en 계산기 제목·도움말",
    load: async () =>
      render((await import("@/app/en/EnglishSalaryCalculator")).default) + render((await import("@/app/en/help/page")).default),
    expected: (y) => [
      `Korea take-home salary estimate · ${y}</h2>`,
      `The English home form uses the same ${y} simplified regular-employee calculation as the Korean home page.`,
    ],
  },
  ...BONUS_FOOTERS.map(([name, load, text]): RateYearSurface => ({
    id: `/calc/${name}-bonus 출처 문장`,
    load: async () => render((await load()).default),
    expected: (y) => [text(y)],
  })),
];
