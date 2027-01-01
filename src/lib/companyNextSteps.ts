// src/lib/companyNextSteps.ts
//
// 회사·비교 페이지 마지막 광고 아래 블록(CompanyNextSteps)의 자료 형식과 주소 → 내용 조회.
// 자료를 만드는 쪽은 companyNextStepsMap.ts, 고르는 쪽은 CompanyBelowAdsBlocks.tsx(둘 다 서버 전용).
// ★ 이 파일에 @/data/* 나 회사 자료를 import 하지 말 것 — 화면 컴포넌트가 형식을 가져다 쓴다.
//
// 자료 형식(업종마다 짧은 문자열 하나). 2026-12-25 부터는 브라우저로 가지 않는다 — 각 쪽에는 그 쪽의 내용만 실린다.
//  - 회사 id 는 companyJobsMap 의 회사 순서를 번호로 쓴다.
//  - 업종마다 문자열 하나: '{공시 업종 순위 id}|{그 업종 이름}|{회사}|{회사}|…' (순위 쪽이 없는 업종은 앞 두 칸이 빈칸)
//  - 회사 = 번호 2자리 + ('-' 또는 공시 6자리) + 이름. 공시 6자리 = 평균연봉 만원 3 + 근속 0.1년 2('__' = 없음) + 출처 1.
//    숫자는 모두 36진수.
//  - 회사는 고정된 비교 목록에 나오는 순서이고, 이웃한 두 회사는 비교 페이지가 실제로 있다. 빈 칸은 비교 페이지가 끊기는 자리.
import type { CompanyJobsMap } from "@/lib/companyJobsResolve";

/** 공시 표에 쓰는 사업연도 — 이 연도 값만 싣는다. 새 사업보고서를 반영할 때 회사 자료와 함께 올린다 */
export const NEXT_STEPS_FISCAL_YEAR = "2025";

export type DisclosureSource = "d" | "a" | "p";

export interface NextStepsDisclosure {
  avgSalaryManwon: number;
  avgTenureYears: number | null;
  source: DisclosureSource;
}

export interface NextStepsCompany {
  id: string;
  name: string;
  disclosed: NextStepsDisclosure | null;
}

export interface NextStepsLink {
  href: string;
  label: string;
}

export type CompanyNextStepsContent =
  | { kind: "company"; company: NextStepsCompany; links: NextStepsLink[] }
  | {
      kind: "compare";
      /** 두 회사 모두 공시 평균이 있을 때만 */
      table: [NextStepsCompany, NextStepsCompany] | null;
      links: NextStepsLink[];
    };

const NO_TENURE = "__";
const encode36 = (value: number, length: number) => {
  const text = Math.round(value).toString(36).padStart(length, "0");
  if (text.length !== length) throw new Error(`companyNextSteps: ${value} 이 36진수 ${length}자리를 넘습니다`);
  return text;
};

/** 회사 한 칸 → 문자열 (서버 전용으로 쓰지만 형식을 한곳에서 관리하려고 여기 둔다) */
export function encodeNextStepsCompany(index: number, name: string, disclosed: NextStepsDisclosure | null): string {
  const value = disclosed
    ? encode36(disclosed.avgSalaryManwon, 3) +
      (disclosed.avgTenureYears == null ? NO_TENURE : encode36(disclosed.avgTenureYears * 10, 2)) +
      disclosed.source
    : "-";
  return encode36(index, 2) + value + name;
}

function decodeNextStepsCompany(cell: string, ids: readonly string[]): NextStepsCompany | null {
  const id = ids[parseInt(cell.slice(0, 2), 36)];
  if (!id) return null;
  if (cell[2] === "-") return { id, name: cell.slice(3), disclosed: null };
  const tenure = cell.slice(5, 7);
  return {
    id,
    name: cell.slice(8),
    disclosed: {
      avgSalaryManwon: parseInt(cell.slice(2, 5), 36),
      avgTenureYears: tenure === NO_TENURE ? null : parseInt(tenure, 36) / 10,
      source: cell[7] as DisclosureSource,
    },
  };
}

/** 회사 전용 성과급 계산기 — CompanyBonusCalculatorLink 의 COMPANY_BONUS_MAP 과 같은 목록(테스트가 대조한다) */
export const COMPANY_BONUS_SLUG: Readonly<Record<string, string>> = {
  "samsung-electronics": "samsung-bonus",
  "sk-hynix": "sk-hynix-bonus",
  hyundai: "hyundai-bonus",
  kia: "kia-bonus",
  lgensol: "lg-energy-bonus",
  "hd-hyundai-heavy": "hd-hyundai-bonus",
  naver: "naver-bonus",
  kakao: "kakao-bonus",
  posco: "posco-bonus",
  "samsung-sdi": "samsung-sdi-bonus",
  "lg-chem": "lg-chem-bonus",
  celltrion: "celltrion-bonus",
  "hyundai-rotem": "hyundai-rotem-bonus",
  "samsung-display": "samsung-display-bonus",
  "samsung-biologics": "samsung-biologics-bonus",
  "lg-display": "lg-display-bonus",
  "sk-innovation": "sk-innovation-bonus",
  "s-oil": "s-oil-bonus",
  "gs-caltex": "gs-caltex-bonus",
  "doosan-enerbility": "doosan-enerbility-bonus",
  "hyundai-mobis": "hyundai-mobis-bonus",
  "hanwha-aerospace": "hanwha-aerospace-bonus",
  kepco: "kepco-bonus",
};

/** 전용 계산기는 없지만 같은 제도를 다루는 계산기가 있는 곳 — 라벨에 기준 회사를 밝혀 그 회사 지급률로 읽히지 않게 한다 */
const RELATED_BONUS: readonly { href: string; label: string; ids: readonly string[] }[] = [
  {
    href: "/calc/sk-innovation-bonus",
    label: "SK이노베이션 계열 성과급 계산기",
    ids: ["sk-on", "sk-energy"],
  },
  {
    // 경영평가 등급별 지급률을 함께 쓰는 공기업
    href: "/calc/kepco-bonus",
    label: "공기업 경영평가 성과급 계산기 (한전 기준)",
    ids: [
      "kogas", "khnp", "kdhc", "korea-east-west-power", "korea-south-east-power", "korea-southern-power",
      "korea-western-power", "korea-midland-power", "kepco-kps", "kepco-kdn", "kepco-engineering",
      "korail", "incheon-airport", "korea-airports", "lh", "k-water", "korea-highway",
    ],
  },
];

function bonusLink(company: NextStepsCompany): NextStepsLink {
  const slug = COMPANY_BONUS_SLUG[company.id];
  if (slug) return { href: `/calc/${slug}`, label: `${company.name} 성과급 계산기` };
  const related = RELATED_BONUS.find((entry) => entry.ids.includes(company.id));
  if (related) return { href: related.href, label: related.label };
  return { href: "/calc/bonus-calculators", label: "회사별 성과급 계산기 모음" };
}

/** 업종 안에서 비교 페이지가 있는 두 회사 [주소 앞쪽, 뒤쪽] — 이웃한 회사와, 앞 세 곳의 첫째·셋째 (comparePairSlugs.ts 의 모양) */
function comparePairs(cells: readonly (NextStepsCompany | null)[]): [NextStepsCompany, NextStepsCompany][] {
  const pairs: [NextStepsCompany, NextStepsCompany][] = [];
  for (let i = 0; i < cells.length - 1; i++) {
    const [high, low] = [cells[i], cells[i + 1]];
    if (high && low) pairs.push([high, low]);
  }
  const [first, second, third] = cells;
  if (first && second && third) pairs.push([first, third]);
  return pairs;
}

const compareLink = ([high, low]: [NextStepsCompany, NextStepsCompany]): NextStepsLink => ({
  href: `/salary-db/compare/${high.id}-vs-${low.id}`,
  label: `${high.name} vs ${low.name} 연봉 비교`,
});

/**
 * 주소 → 블록 내용. 회사(/salary-db/[id])와 비교(/salary-db/compare/[a]-vs-[b]) 두 가지뿐이고,
 * 허브·순위·상장사 목록·제보 화면과 모르는 회사는 null.
 */
export function resolveCompanyNextSteps(
  pathname: string | null,
  jobs: CompanyJobsMap,
  groups: readonly string[],
): CompanyNextStepsContent | null {
  const segments = (pathname ?? "").split("/").filter(Boolean);
  if (segments[0] !== "salary-db") return null;
  const isCompare = segments.length === 3 && segments[1] === "compare";
  if (segments.length !== 2 && !isCompare) return null;

  let target = segments[segments.length - 1];
  try {
    target = decodeURIComponent(target);
  } catch {
    return null;
  }
  const wanted = isCompare ? target.split("-vs-") : [target];
  if (isCompare && wanted.length !== 2) return null;

  const ids = jobs.flatMap((hub) => hub.companies);
  const index = ids.indexOf(wanted[0]);
  if (index < 0) return null;
  // 업종이 다른 짝(많이 찾는 짝)의 상대는 다른 업종 묶음에 있다
  const findElsewhere = (id: string): NextStepsCompany | null => {
    const at = ids.indexOf(id);
    if (at < 0) return null;
    const cell = groups.flatMap((g) => g.split("|").slice(2)).find((c) => c.startsWith(encode36(at, 2)));
    return cell ? decodeNextStepsCompany(cell, ids) : null;
  };
  const marker = `|${encode36(index, 2)}`;

  for (const group of groups) {
    if (!group.includes(marker)) continue;
    const [rankingId, rankingName, ...rest] = group.split("|");
    const cells = rest.map((cell) => decodeNextStepsCompany(cell, ids));
    const company = cells.find((cell) => cell?.id === wanted[0]);
    if (!company) continue;
    const pairs = comparePairs(cells);

    if (isCompare) {
      const other = cells.find((cell) => cell?.id === wanted[1]) ?? findElsewhere(wanted[1]);
      if (!other) return null;
      const links = pairs
        .filter(([high, low]) => {
          const shared = [high.id, low.id].filter((id) => wanted.includes(id)).length;
          return shared === 1;
        })
        .slice(0, 3)
        .map(compareLink);
      const table: [NextStepsCompany, NextStepsCompany] | null =
        company.disclosed && other.disclosed ? [company, other] : null;
      return table || links.length > 0 ? { kind: "compare", table, links } : null;
    }

    const links = pairs
      .filter((pair) => pair.includes(company))
      .slice(0, 2)
      .map(compareLink);
    links.push(bonusLink(company));
    links.push(
      rankingId
        ? { href: `/salary-db/listed/industry/${rankingId}`, label: `${rankingName} 공시기업 연봉 순위` }
        : { href: "/salary-db/ranking", label: "회사별 연봉 순위" },
    );
    return { kind: "company", company, links };
  }
  return null;
}
