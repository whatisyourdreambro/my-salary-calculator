// L10'(승인⑧) 회사 meta description 회귀 가드 — A7'·A4'·COMP-06 동봉 (2026-09-25 준비, 2026-10-01 KST 적용)
//
//  - 회사 <title> 은 불변 원칙: 전 회사 제목을 fixtures/companyTitles-2026-09-25.json(58b8876d 출력 그대로 — 재생성·수정
//    금지)과 적용 전·후 두 시점 모두 대조한다. 운영자 승인 예외(APPROVED_TITLE_CHANGES)만 새 제목을 기대한다.
//  - 적용 후 description: 150자 이하 · '로그인 없이'(A7') · 'N월 업데이트'/'최신' 없음(COMP-06) ·
//    og:description = meta description, og:title = <title>(NV-8).
//  - 공시 평균연봉 후미(L10'): DART·알리오 원문 + 2025 사업연도 + 공시 1인평균 기준(산정치 제외) +
//    title '신입~시니어' 범위 안 회사만. 대상 수는 빌드마다 실측(2026-09-25 기준 164곳).
//  - 대상 회사만 페이지 수정일(sitemap lastmod·RSS pubDate)이 적용일로 오른다.
//  - A4': 공시 카드 출처 줄 라벨·DART 주입 꼬리(' — OpenDART 수집') 생략 — 같은 게이트 뒤, 줄 길이가
//    종전보다 길어지지 않는다(광고 위 높이 불변). FAQ '공시 인용 출처' 도 같은 게이트로 꼬리를 뺀다.
//  - 적용 전 빌드: description·공시 카드 HTML·회사 연봉 FAQ·페이지 수정일이 bd68d860(병합 전 main) 출력과
//    바이트 동일 — fixtures/companyPreGate-bd68d860.json(그 커밋 src 로 생성, 이후 코드로 재생성 금지).
//    L10' 적용 배포 확인 뒤 seo.ts 적용 전 분기를 지울 때 이 고정본과 '적용 전' 테스트도 같이 지운다.
// 시각은 vi.setSystemTime 으로 고정한다(게이트가 빌드 시각을 읽는다).

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import titleSnapshot from "./fixtures/companyTitles-2026-09-25.json";
import preGateSnapshot from "./fixtures/companyPreGate-bd68d860.json";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import {
  companyMetadataInput,
  companyPageTitleAndDescription,
  metadataTitleText,
} from "@/lib/companyPageMetadata";
import { buildCompanyMetadata, COMPANY_DESCRIPTION_MAX_CHARS } from "@/lib/seo";
import {
  COMPANY_META_DISCLOSED_FISCAL_YEAR,
  COMPANY_META_DISCLOSED_FROM_MS,
  companyMetaDisclosedFigure,
  isCompanyMetaDisclosedLive,
  isOfficialDisclosureUrl,
} from "@/lib/companyMetaDisclosed";
import { DART_INJECTED_SOURCE_TAIL, displayedDisclosedSource } from "@/lib/companyMetaGate";
import { buildCompanySalaryFaq } from "@/lib/companySalaryBasis";
import { companyPageModified } from "@/lib/pageModified";
import { COMPANY_BONUS_TITLE_DATE, COMPANY_FAQ_REVIEW_DATE, COMPANY_META_DISCLOSED_DATE, COMPANY_PAY_FACTS_DATE, TAX_TABLE_EFFECTIVE_DATE } from "@/config/siteDates";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { companyPayBelowNotes } from "@/data/companyPay/below";
import { COMPANY_AVERAGE_CORRECTED_IDS } from "@/config/companyAverageCorrected";
import { COMPANY_BONUS_TITLE_IDS, COMPANY_BONUS_TITLES_APPROVED } from "@/config/companyBonusTitles";
import { formatManwonKorean } from "@/lib/manwonFormat";
import CompanyDisclosedSalary, { disclosedSourceLabel } from "@/components/CompanyDisclosedSalary";
import { GET as rssCompaniesGET } from "@/app/rss-companies.xml/route";
import type { CompanyProfile } from "@/types/company";
import { getPublicPay, PUBLIC_PAY_IDS } from "@/data/publicPay";

/** 9/30 23:59:59.999 KST — 적용 직전 */
const BEFORE = new Date("2026-09-30T14:59:59.999Z");
/** 10/1 00:00 KST — 적용 시작 */
const FROM = new Date("2026-09-30T15:00:00.000Z");
/** 적용 후 임의 시각(10/1 12:00 KST) */
const LIVE = new Date("2026-10-01T03:00:00.000Z");

function at(date: Date) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(date);
}

afterEach(() => {
  vi.useRealTimers();
});

const companies = companyRepository.getAll();
// Historical output fixtures must retain their historical inputs. At bd68d860,
// korea-highway had no disclosed block (krCompanies_Batch12.ts), and enrichment
// raised its 2026-05-15 data date to TAX_TABLE_EFFECTIVE_DATE = 2026-09-25.
// Current disclosure retention is independently checked by companyDisclosedRetention.test.ts.
// Do not rewrite the bd68d860 output fixture when current company data changes.
const historicalCompanies = companies.map((company): CompanyProfile => company.id === "korea-highway"
  ? { ...company, disclosed: undefined, lastUpdated: "2026-09-25" }
  // 2027-01-01 요율 전환으로 전 회사의 하한 날짜가 올라갔다 — 고정본은 그때의 하한(2026-09-25)으로 견준다
  : company.lastUpdated === TAX_TABLE_EFFECTIVE_DATE ? { ...company, lastUpdated: "2026-09-25" } : company);
const snapshot = titleSnapshot as Record<string, string>;
const pre = preGateSnapshot as {
  descriptions: Record<string, string>;
  disclosedSources: Record<string, string>;
  cardSha256: Record<string, string>;
  salaryFaqSha256: Record<string, string>;
};
/** 고정본 뒤 공시 카드 note 를 고친 회사(같은 폭 숫자 교체) — 적용 전 카드 바이트 대조에서만 뺀다.
 *  korea-investment: '증권업 평균연봉 전체 1위 수준' -> '4위 수준'(DART 2025 증권업 24곳 중 4위, 2026-10).
 *  sk-innovation: 바로 아래 DART 배지(+20.3%)와 반대로 읽히던 근거 없는 '2024년(1억6,800만원) 대비 하락' 문장 삭제
 *  (더 짧은 note, N2-data-03 data-b04-M01, 2026-11-18 — companyFactFixesN2a.test.ts 가 새 note 를 고정).
 *  hyundai: 남 평균 1억3,100만 -> DART 값 1억3,200만, kepco: 내부 작업 말 삭제(2026-12-25 — y27Codata05CompanyFacts.test.ts 가 고정).
 *  lgensol: '낮아졌다가 회복 중' -> '낮아졌다'(사업보고서 2023년 1억2,300만 · 2024년 1억1,800만 · 2025년 1억1,200만, 2026-12-25).
 *  hd-hyundai-heavy: 보고서에 없는 '법인 재산정 기준'·'전년 대비 급등' 삭제, 2019년 분할 설립 사실로 바꿈(2026-12-25 — y27Top6CompanyFacts.test.ts).
 *  hyundai 는 출처도 보도 인용에서 사업보고서 원문으로, 근속 15.7년 -> 15.8년(아래 출처 목록에도 있다).
 *  korail·khnp·kepco: 알리오 원문으로 note 를 고치고(코레일) 출처를 보도에서 알리오로 바꿈(한수원·한전), 2026-12-25 — y27Top5PublicFacts.test.ts.
 *  CARDS_NOW_ALIO: 자동 주입 DART 카드를 알리오 정규직 평균(수기 disclosed)으로 바꾼 상장·발전 공기업 일곱 곳 — 한전·가스공사와 같은 기준(2026-12-25). */
const CARDS_NOW_ALIO: readonly string[] = [
  "kangwon-land", "kdhc", "kepco-engineering", "kepco-kps", "korea-east-west-power", "korea-south-east-power", "korea-western-power",
];
const CARD_NOTE_CHANGED_AFTER_FIXTURE: readonly string[] = ["korea-investment", "sk-innovation", "hyundai", "kepco", "korail", "khnp", "lgensol", "hd-hyundai-heavy", ...CARDS_NOW_ALIO];
/** 고정본 뒤 수기 공시 카드의 헤드라인·출처·note 를 원문 값으로 바로잡은 회사 — 적용 전 카드 바이트 대조에서만 뺀다
 *  (적용 후 '출처 줄 글자 수 ≤ 종전' 검사는 그대로 받는다). 고친 값은 companyFixes1030.test.ts(db-insurance)·
 *  companyFixes1102.test.ts(meritz-fire)가 고정한다. 고정본 bd68d860 은 재생성하지 않는다.
 *  db-insurance: 보도 인용 1억3,700만원 -> DART 2025 사업보고서 원문 1억370만원(A5, 2026-10).
 *  meritz-fire: 세계일보 인용 -> DART 2025 사업보고서 원문 합계 행, 값 1억4,397만원 동일, 출처·note 교체(운영자 승인 15번, 2026-11-02).
 *  hyosung-heavy·hyosung-tnc·st-pharm: 부문 줄과 합계 줄을 모두 더해 두 배로 나오던 직원 수를 바로잡음
 *  (7,134 -> 3,567명 · 2,532 -> 1,266명 · 1,560 -> 780명, 2026-12-25 — scripts/__tests__/dart-rows.test.mjs).
 *  gs-enc·hmm: 성별 행 가중 평균 대신 원문 합계 행의 1인평균(1억500만 · 1억3,000만원, 2026-12-25).
 *  deloitte-anjin: 2026년 5월 결산 값 1억1,510만원으로 갱신(직전 1억1,711만원, 2026-12-25).
 *  hana-bank·shinhan-bank·kb-bank·woori-bank: 보도 인용을 사업보고서 원문으로 바꾸고 하나·우리은행 근속(15.6 · 16.4년)을 바로잡음. 평균은 그대로다(2026-12-25).
 *  ibk: 근속을 평균과 같은 전 직원 기준(15.5년)으로, note 는 은행연합회·알리오 두 공시의 집계 범위 차이로 바로잡음(2026-12-25).
 *  nh-securities: 부문별 가중 근사치 1억8,500만 -> 사업보고서 합계 행 1억8,400만원(2026-12-25). 아래 네 줄은 y27Top4BankFacts.test.ts 가 고정한다. */
const DISCLOSED_VALUE_CORRECTED_AFTER_FIXTURE: readonly string[] = ["db-insurance", "meritz-fire", "hyosung-heavy", "hyosung-tnc", "st-pharm", "gs-enc", "hmm", "deloitte-anjin", "hana-bank", "shinhan-bank", "kb-bank", "woori-bank", "ibk", "nh-securities",
  // 2026-12-27 사업보고서 합계 줄로 바로잡은 회사(src/config/companyAverageCorrected.ts)
  ...COMPANY_AVERAGE_CORRECTED_IDS];
/** 위 두 목록 가운데 출처 문구까지 바뀐 회사 — FAQ 출처 대조는 이 회사들만 뺀다(나머지는 숫자나 note 만 바뀌었다) */
const DISCLOSED_SOURCE_CHANGED_AFTER_FIXTURE: readonly string[] = ["korea-investment", "db-insurance", "meritz-fire", "deloitte-anjin", "hana-bank", "shinhan-bank", "kb-bank", "woori-bank", "ibk", "nh-securities", "hyundai", "kepco", "khnp", ...CARDS_NOW_ALIO];
/** 고정본(58b8876d 출력) 뒤 운영자 승인으로 <title> 을 바꾼 회사 — 이 회사만 새 제목을 기대하고, 나머지 전 회사는
 *  고정본과 바이트 동일해야 한다. 2026-11-01 승인 목록 8번(B34):
 *  - kotra: 검색 표기 '코트라' + 자체 추정 수치 생략(titleName·titleFigures — 신입 추정이 알리오 2025 결산 초임보다 높다)
 *  - lig-nex1: 2026-03-31 상호 변경 — 현재 상장명(구 사명), 수치 없음(nameChange.currentListedName) */
const APPROVED_TITLE_CHANGES: Readonly<Record<string, string>> = {
  kotra: "코트라 연봉 2026 (KOTRA) — 신입 초봉·직급별 연봉표 | 머니샐러리",
  "lig-nex1": "LIG디펜스앤에어로스페이스(구 LIG넥스원) 연봉 2026 — 신입 초봉·직급별 연봉표 | 머니샐러리",
};
/** 직급별 연봉표를 공시·보도에 맞춰 바로잡아 제목 속 금액만 달라진 회사 — 제목 틀은 그대로다(2026-12-25, y27FlagshipPayTables.test.ts) */
const PAY_TABLE_CORRECTED_TITLES: Readonly<Record<string, string>> = {
  "samsung-electronics": "삼성전자 연봉 2026 — 신입 7,200만원~시니어 1억 700만원 직급별 연봉표 | 머니샐러리",
  "sk-hynix": "SK하이닉스 연봉 2026 — 신입 1억원~시니어 1억 5,950만원 직급별 연봉표 | 머니샐러리",
  // 2026-12-25 첫 묶음 — 실제로 지급된 성과급과 공시 평균에 맞춤(y27PayTablesA.test.ts)
  lgensol: "LG에너지솔루션 연봉 2026 — 신입 5,750만원~시니어 1억 700만원 직급별 연봉표 | 머니샐러리",
  ncsoft: "엔씨소프트 연봉 2026 — 신입 6,500만원~시니어 1억 800만원 직급별 연봉표 | 머니샐러리",
  lgelectronics: "LG전자 연봉 2026 — 신입 6,200만원~시니어 1억 300만원 직급별 연봉표 | 머니샐러리",
  "lg-cns": "LG CNS 연봉 2026 — 신입 5,750만원~시니어 9,500만원 직급별 연봉표 | 머니샐러리",
  "samsung-electro-mechanics": "삼성전기 연봉 2026 — 신입 6,400만원~시니어 1억 450만원 직급별 연봉표 | 머니샐러리",
  "samsung-sdi": "삼성SDI 연봉 2026 — 신입 6,800만원~시니어 9,300만원 직급별 연봉표 | 머니샐러리",
  "lg-display": "LG디스플레이 연봉 2026 — 신입 5,550만원~시니어 8,900만원 직급별 연봉표 | 머니샐러리",
  "posco-dx": "포스코DX 연봉 2026 — 신입 6,900만원~시니어 8,400만원 직급별 연봉표 | 머니샐러리",
  // 2026-12-25 은행·보험 묶음 — 은행연합회 직급별 공시와 보도된 초봉·성과급에 맞춤(y27PayTablesB.test.ts)
  ibk: "IBK기업은행 연봉 2026 — 신입 6,000만원~시니어 8,350만원 직급별 연봉표 | 머니샐러리",
  "hyundai-marine": "현대해상 연봉 2026 — 신입 5,800만원~시니어 9,900만원 직급별 연봉표 | 머니샐러리",
  "kb-insurance": "KB손해보험 연봉 2026 — 신입 5,800만원~시니어 9,850만원 직급별 연봉표 | 머니샐러리",
  "meritz-fire": "메리츠화재 연봉 2026 — 신입 9,750만원~시니어 1억 4,700만원 직급별 연봉표 | 머니샐러리",
  // 2026-12-25 화학·바이오·정유·유통 묶음 — 실제로 지급된 성과급과 공시 평균에 맞춤(y27PayTablesD.test.ts)
  "lg-chem": "LG화학 연봉 2026 — 신입 5,800만원~시니어 8,900만원 직급별 연봉표 | 머니샐러리",
  "sk-on": "SK온 연봉 2026 — 신입 6,150만원~시니어 1억 50만원 직급별 연봉표 | 머니샐러리",
  "sk-bioscience": "SK바이오사이언스 연봉 2026 — 신입 6,000만원~시니어 9,700만원 직급별 연봉표 | 머니샐러리",
  "samsung-biologics": "삼성바이오로직스 연봉 2026 — 신입 8,750만원~시니어 1억 3,500만원 직급별 연봉표 | 머니샐러리",
  "hd-hyundai-oilbank": "HD현대오일뱅크 연봉 2026 — 신입 7,250만원~시니어 1억 1,850만원 직급별 연봉표 | 머니샐러리",
  "lotte-mart": "롯데마트 연봉 2026 — 신입 5,050만원~시니어 7,700만원 직급별 연봉표 | 머니샐러리",
  // 2026-12-25 자동차·조선·건설 묶음 — 실제로 지급된 성과급과 회사가 밝힌 평균에 맞춤(y27PayTablesC.test.ts)
  kia: "기아 연봉 2026 — 신입 9,000만원~시니어 1억 2,300만원 직급별 연봉표 | 머니샐러리",
  "hyundai-mobis": "현대모비스 연봉 2026 — 신입 8,900만원~시니어 1억 2,200만원 직급별 연봉표 | 머니샐러리",
  // 2027-01-02: 763% 지급이 보도돼 2024~2026년 평균을 다시 셈함(7,000만원~1억 600만원 →)
  "hd-hyundai-heavy": "HD현대중공업 연봉 2026 — 신입 7,500만원~시니어 1억 1,400만원 직급별 연봉표 | 머니샐러리",
  "samsung-heavy": "삼성중공업 연봉 2026 — 신입 6,800만원~시니어 1억 750만원 직급별 연봉표 | 머니샐러리",
  "hyundai-enc": "현대건설 연봉 2026 — 신입 6,250만원~시니어 9,950만원 직급별 연봉표 | 머니샐러리",
  "hyundai-engineering": "현대엔지니어링 연봉 2026 — 신입 5,800만원~시니어 9,200만원 직급별 연봉표 | 머니샐러리",
  "hdc-hyundai": "HDC현대산업개발 연봉 2026 — 신입 5,350만원~시니어 8,600만원 직급별 연봉표 | 머니샐러리",
  "daewoo-enc": "대우건설 연봉 2026 — 신입 5,400만원~시니어 8,600만원 직급별 연봉표 | 머니샐러리",
  "gs-enc": "GS건설 연봉 2026 — 신입 6,400만원~시니어 8,500만원 직급별 연봉표 | 머니샐러리",
  "dl-enc": "DL이앤씨 연봉 2026 — 신입 5,350만원~시니어 8,500만원 직급별 연봉표 | 머니샐러리",
  "posco-enc": "포스코이앤씨 연봉 2026 — 신입 6,500만원~시니어 8,650만원 직급별 연봉표 | 머니샐러리",
  // 2026-12-25 두 번째 확인 — KT 신입은 합의된 초봉 기준, 원익IPS 는 공시 평균 기준, EY한영은 보도된 수습 연봉의 아래 끝
  kt: "KT 연봉 2026 — 신입 7,000만원~시니어 1억 500만원 직급별 연봉표 | 머니샐러리",
  "wonik-ips": "원익IPS 연봉 2026 — 신입 5,000만원~시니어 8,500만원 직급별 연봉표 | 머니샐러리",
  "ey-hanyoung": "EY한영 연봉 2026 — 신입 6,000만원~시니어 1억 2,300만원 직급별 연봉표 | 머니샐러리",
  hyundai: "현대자동차 연봉 2026 — 신입 8,800만원~시니어 1억 2,400만원 직급별 연봉표 | 머니샐러리",
  // 2026-12-25 방문이 많은 쪽 다시 확인 — 교육부가 밝힌 초봉과 사무직 공시 평균에 맞춤(y27Top6CompanyFacts.test.ts)
  kai: "한국항공우주산업 연봉 2026 — 신입 7,000만원~시니어 1억 200만원 직급별 연봉표 | 머니샐러리",
};
/** 급여 공시 전체를 옮긴 공공기관 40곳(src/data/publicPay.ts, 2026-12-25) — 신입은 알리오 공시 초임, 시니어는 공시 초임과 평균보수를 이은 추정. 제목 틀은 그대로다 */
const PUBLIC_PAY_TITLES: Readonly<Record<string, string>> = {
  korail: "한국철도공사 연봉 2026 — 신입 3,917만원~시니어 5,900만원 직급별 연봉표 | 머니샐러리",
  kepco: "한국전력공사 연봉 2026 — 신입 4,721만원~시니어 7,700만원 직급별 연봉표 | 머니샐러리",
  "k-water": "한국수자원공사 연봉 2026 — 신입 4,171만원~시니어 6,650만원 직급별 연봉표 | 머니샐러리",
  nhis: "국민건강보험공단 연봉 2026 — 신입 4,321만원~시니어 5,850만원 직급별 연봉표 | 머니샐러리",
  lh: "한국토지주택공사 연봉 2026 — 신입 4,118만원~시니어 6,500만원 직급별 연봉표 | 머니샐러리",
  khnp: "한국수력원자력 연봉 2026 — 신입 4,441만원~시니어 7,900만원 직급별 연봉표 | 머니샐러리",
  nps: "국민연금공단 연봉 2026 — 신입 4,105만원~시니어 5,950만원 직급별 연봉표 | 머니샐러리",
  krc: "한국농어촌공사 연봉 2026 — 신입 3,724만원~시니어 5,800만원 직급별 연봉표 | 머니샐러리",
  "credit-guarantee": "신용보증기금 연봉 2026 — 신입 5,405만원~시니어 7,950만원 직급별 연봉표 | 머니샐러리",
  depic: "예금보험공사 연봉 2026 — 신입 5,131만원~시니어 7,550만원 직급별 연봉표 | 머니샐러리",
  "exim-bank": "한국수출입은행 연봉 2026 — 신입 5,040만원~시니어 8,800만원 직급별 연봉표 | 머니샐러리",
  hira: "건강보험심사평가원 연봉 2026 — 신입 4,201만원~시니어 6,300만원 직급별 연봉표 | 머니샐러리",
  "housing-finance": "한국주택금융공사 연봉 2026 — 신입 4,224만원~시니어 7,500만원 직급별 연봉표 | 머니샐러리",
  "incheon-airport": "인천국제공항공사 연봉 2026 — 신입 4,888만원~시니어 7,850만원 직급별 연봉표 | 머니샐러리",
  kamco: "한국자산관리공사 연봉 2026 — 신입 4,866만원~시니어 7,250만원 직급별 연봉표 | 머니샐러리",
  "kangwon-land": "강원랜드 연봉 2026 — 신입 4,045만원~시니어 6,000만원 직급별 연봉표 | 머니샐러리",
  kcomwel: "근로복지공단 연봉 2026 — 신입 3,664만원~시니어 5,050만원 직급별 연봉표 | 머니샐러리",
  kdhc: "한국지역난방공사 연봉 2026 — 신입 3,788만원~시니어 6,650만원 직급별 연봉표 | 머니샐러리",
  "kepco-engineering": "한국전력기술 연봉 2026 — 신입 4,313만원~시니어 7,650만원 직급별 연봉표 | 머니샐러리",
  "kepco-kdn": "한전KDN 연봉 2026 — 신입 3,730만원~시니어 6,300만원 직급별 연봉표 | 머니샐러리",
  "kepco-kps": "한전KPS 연봉 2026 — 신입 4,457만원~시니어 7,150만원 직급별 연봉표 | 머니샐러리",
  khug: "주택도시보증공사 연봉 2026 — 신입 4,772만원~시니어 7,700만원 직급별 연봉표 | 머니샐러리",
  kibo: "기술보증기금 연봉 2026 — 신입 5,349만원~시니어 7,600만원 직급별 연봉표 | 머니샐러리",
  kic: "한국투자공사 연봉 2026 — 신입 5,303만원~시니어 1억 2,550만원 직급별 연봉표 | 머니샐러리",
  knto: "한국관광공사 연봉 2026 — 신입 3,780만원~시니어 6,150만원 직급별 연봉표 | 머니샐러리",
  kogas: "한국가스공사 연봉 2026 — 신입 5,085만원~시니어 7,950만원 직급별 연봉표 | 머니샐러리",
  koica: "한국국제협력단 연봉 2026 — 신입 4,002만원~시니어 6,250만원 직급별 연봉표 | 머니샐러리",
  komsco: "한국조폐공사 연봉 2026 — 신입 4,085만원~시니어 6,350만원 직급별 연봉표 | 머니샐러리",
  "korea-airports": "한국공항공사 연봉 2026 — 신입 4,077만원~시니어 6,250만원 직급별 연봉표 | 머니샐러리",
  "korea-east-west-power": "한국동서발전 연봉 2026 — 신입 4,754만원~시니어 7,700만원 직급별 연봉표 | 머니샐러리",
  "korea-env-corp": "한국환경공단 연봉 2026 — 신입 3,689만원~시니어 5,400만원 직급별 연봉표 | 머니샐러리",
  "korea-highway": "한국도로공사 연봉 2026 — 신입 4,237만원~시니어 6,700만원 직급별 연봉표 | 머니샐러리",
  "korea-midland-power": "한국중부발전 연봉 2026 — 신입 4,745만원~시니어 7,900만원 직급별 연봉표 | 머니샐러리",
  "korea-racing-authority": "한국마사회 연봉 2026 — 신입 4,745만원~시니어 7,400만원 직급별 연봉표 | 머니샐러리",
  "korea-south-east-power": "한국남동발전 연봉 2026 — 신입 4,488만원~시니어 7,750만원 직급별 연봉표 | 머니샐러리",
  "korea-southern-power": "한국남부발전 연봉 2026 — 신입 4,698만원~시니어 7,800만원 직급별 연봉표 | 머니샐러리",
  "korea-western-power": "한국서부발전 연봉 2026 — 신입 4,981만원~시니어 7,900만원 직급별 연봉표 | 머니샐러리",
  koroad: "도로교통공단 연봉 2026 — 신입 3,262만원~시니어 5,400만원 직급별 연봉표 | 머니샐러리",
  kdb: "한국산업은행 연봉 2026 — 신입 5,483만원~시니어 8,550만원 직급별 연봉표 | 머니샐러리",
  kspo: "국민체육진흥공단 연봉 2026 — 신입 4,533만원~시니어 6,000만원 직급별 연봉표 | 머니샐러리",
};
/** '{회사} 성과급'을 많이 찾고 쪽에 그 사실이 있는 회사 — '연봉 2026' 자리만 '연봉·성과급 2026'으로 바뀌었다(2026-12-27, src/config/companyBonusTitles.ts).
 *  금액은 위 목록과 같고, 사이트 이름까지 60자를 넘으면 끝의 '직급별 연봉표'가 '연봉표'다. 규칙은 y27CompanyBonusTitles.test.ts. */
const BONUS_TITLES: Readonly<Record<string, string>> = !COMPANY_BONUS_TITLES_APPROVED ? {} /* 되돌렸을 때 — 운영자 허락은 2027-01-01 */ : {
  "hyundai-steel": "현대제철 연봉·성과급 2026 — 신입 6,800만원~시니어 1억 1,600만원 직급별 연봉표 | 머니샐러리",
  "hanwha-ocean": "한화오션 연봉·성과급 2026 — 신입 5,500만원~시니어 9,700만원 직급별 연봉표 | 머니샐러리",
  korail: "한국철도공사 연봉·성과급 2026 — 신입 3,917만원~시니어 5,900만원 직급별 연봉표 | 머니샐러리",
  "samsung-electro-mechanics": "삼성전기 연봉·성과급 2026 — 신입 6,400만원~시니어 1억 450만원 직급별 연봉표 | 머니샐러리",
  "samsung-cnt": "삼성물산 연봉·성과급 2026 — 신입 7,100만원~시니어 1억 2,200만원 직급별 연봉표 | 머니샐러리",
  "lg-innotek": "LG이노텍 연봉·성과급 2026 — 신입 7,000만원~시니어 1억 2,100만원 연봉표 | 머니샐러리",
  kt: "KT 연봉·성과급 2026 — 신입 7,000만원~시니어 1억 500만원 직급별 연봉표 | 머니샐러리",
  lgelectronics: "LG전자 연봉·성과급 2026 — 신입 6,200만원~시니어 1억 300만원 직급별 연봉표 | 머니샐러리",
  kakao: "카카오 연봉·성과급 2026 — 신입 6,300만원~시니어 1억 800만원 직급별 연봉표 | 머니샐러리",
  posco: "포스코홀딩스 연봉·성과급 2026 — 신입 7,200만원~시니어 1억 2,500만원 연봉표 | 머니샐러리",
  nexon: "넥슨 연봉·성과급 2026 — 신입 7,200만원~시니어 1억 2,800만원 직급별 연봉표 | 머니샐러리",
  "samsung-sds": "삼성SDS 연봉·성과급 2026 — 신입 6,300만원~시니어 1억 1,300만원 연봉표 | 머니샐러리",
  "korean-air": "대한항공 연봉·성과급 2026 — 신입 6,500만원~시니어 1억 1,500만원 직급별 연봉표 | 머니샐러리",
  "hyundai-marine": "현대해상 연봉·성과급 2026 — 신입 5,800만원~시니어 9,900만원 직급별 연봉표 | 머니샐러리",
  "hanwha-systems": "한화시스템 연봉·성과급 2026 — 신입 7,100만원~시니어 1억 1,800만원 연봉표 | 머니샐러리",
  semes: "세메스 연봉·성과급 2026 — 신입 8,000만원~시니어 1억 3,700만원 직급별 연봉표 | 머니샐러리",
  "samsung-heavy": "삼성중공업 연봉·성과급 2026 — 신입 6,800만원~시니어 1억 750만원 직급별 연봉표 | 머니샐러리",
  hmm: "HMM 연봉·성과급 2026 — 신입 7,000만원~시니어 1억 2,000만원 직급별 연봉표 | 머니샐러리",
  "hanwha-solutions": "한화솔루션 연봉·성과급 2026 — 신입 6,800만원~시니어 1억 1,800만원 연봉표 | 머니샐러리",
  "korea-zinc": "고려아연 연봉·성과급 2026 — 신입 7,200만원~시니어 1억 2,500만원 직급별 연봉표 | 머니샐러리",
  lh: "한국토지주택공사 연봉·성과급 2026 — 신입 4,118만원~시니어 6,500만원 연봉표 | 머니샐러리",
  "lg-cns": "LG CNS 연봉·성과급 2026 — 신입 5,750만원~시니어 9,500만원 직급별 연봉표 | 머니샐러리",
  "db-hitek": "DB하이텍 연봉·성과급 2026 — 신입 5,100만원~시니어 8,800만원 직급별 연봉표 | 머니샐러리",
};
/** 제목 금액은 그대로이고 설명 속 금액만 바로잡은 회사(2026-12-25) — 은행 네 곳의 책임급(은행연합회 직급별 공시).
 * NH농협은행·산업은행·국민건강보험공단은 금액이 고정본과 같고 업데이트 달만 달랐다. 위 historicalCompanies 가 날짜를 맞춘 뒤로는 고정본과 같다. */
const PAY_TABLE_DESCRIPTION_ONLY: ReadonlySet<string> = new Set(["hana-bank", "shinhan-bank", "kb-bank", "woori-bank"]);
const expectedTitle = (id: string) => BONUS_TITLES[id] ?? APPROVED_TITLE_CHANGES[id] ?? PAY_TABLE_CORRECTED_TITLES[id] ?? PUBLIC_PAY_TITLES[id] ?? snapshot[id];
/** 상호 변경 회사의 적용 후 description 머리 문장 — seo.ts buildCompanyMetadata 와 같은 규칙(B34). 그 밖의 회사는 빈 문자열 */
const nameChangeLead = (c: CompanyProfile) =>
  c.nameChange ? `${c.nameChange.changedAt} ${c.name.ko}에서 상호 변경. ` : "";
const SUFFIX_RE = / 공시 평균연봉 (.+)\((\d{4}) 사업연도\)\.$/;
/** 금액은 그대로이고 데이터 날짜(적용 전 설명 꼬리의 'N월 업데이트')만 달라진 회사 — 2026-12-25 복지·근무 형태·장단점을 공시와 회사 안내로 다시 적은 다섯 곳(y27Top2CompanyFacts.test.ts · nh-securities 는 y27Top4BankFacts.test.ts) */
const DATA_DATE_ONLY: ReadonlySet<string> = new Set([]);
const INJECTED_SOURCE_SAMPLE = "금융감독원 전자공시(DART) 사업보고서(2025 사업연도) '직원 등의 현황'";

// base64 표기 — 고정본에 긴 hex 열을 두지 않는다(DART 키 커밋 전 40자리 hex 스캔 게이트 오탐 방지)
const sha256 = (text: string) => createHash("sha256").update(text, "utf8").digest("base64");

/** renderToStaticMarkup 텍스트 이스케이프와 같은 규칙(& < > " ') — 출처 문구 대조용 */
const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");

/** 2026-12-25 카드 첫 문단을 짧게 고쳤다(모든 회사에 같은 안내문) — 고정본과 견줄 때만 종전 문장으로 되돌린다. 숫자·괄호 병기는 그대로 옮긴다 */
/** 첫 문단 금액은 2026-12-25 부터 1억 이상을 억으로 적는다("은 1억 2,500만원입니다") — 고정본의 "12,500만원" 표기로 되돌려 견준다 */
const fiveDigits = (text: string) =>
  text.replace(/(\d+)억(?: ([\d,]+)만)?원/g, (_, eok: string, rest = "0") =>
    `${(Number(eok) * 10_000 + Number(rest.replace(/,/g, ""))).toLocaleString("ko-KR")}만원`);
const withFixtureIntro = (html: string) => {
  const now = /은 ([\d억만, ]+원)(\(DART 급여총액÷인원 산정치 [\d억만, ]+원\))?입니다\. 직급과 연차를 합친 평균이라 위 직급별 연봉표\(추정치\)와 다를 수 있습니다\. 임원·성과급을 넣는 범위는 출처마다 다릅니다\./;
  expect(html).toMatch(now);
  return html.replace(now, (_, amount: string, gap = "") =>
    `은 ${fiveDigits(amount)}입니다. 금융감독원 전자공시(DART) 사업보고서·공공기관 알리오 등 공식 공시(또는 이를 인용한 언론 보도)에 기반한 값으로, 임원 제외 여부·성과급 포함 범위 등 산정 기준은 출처에 따라 다를 수 있습니다${fiveDigits(gap)}. 위 직급별 연봉표는 신입~임원 직급 구조로 나눈 머니샐러리 DB 추정치라, 전 직급·전 연차를 한 번에 평균 낸 공시 수치와는 차이가 날 수 있습니다 — 두 수치를 함께 보면 실제 수준을 더 정확히 가늠할 수 있습니다.`);
};
/** 2026-12-27 — 평균을 누가 셈했는지 적은 말만 바뀌었다(회사가 보고서 합계 줄에 적은 값). 낱말마다 글자 수가 같아 줄바꿈이 같다. 고정본과는 종전 말로 견준다 */
const withFixtureBasisNote = (html: string) =>
  html
    // 근속 숫자가 넓어져도 한 줄에 들도록 '사업연도 2025 기준'에서 '기준'을 뺐다(2026-12-27)
    .replace(/사업연도 (\d{4})(?=<\/p>)/, "사업연도 $1 기준")
    .replace("사업부문·성별을 합쳐서 1인평균급여액을 회사 측이 계산한 값", "사업부문·성별로 공시된 1인평균급여액을 인원 가중 평균한 값")
    .replace("1인평균급여액을 회사 측이 계산한 값", "1인평균급여액을 인원 가중 평균한 값")
    .replace("1인평균급여액을 회사 측이 계산(", "1인평균급여액을 인원 가중 평균(");
/** 공시 카드의 HTML. 처음 볼 때 금액이 한 번 올라간다는 표시(data-ms-count, 2026-12-26)는 글자·높이와 무관해 빼고 견준다 */
const renderCard = (c: CompanyProfile) => {
  const html = withFixtureBasisNote(renderToStaticMarkup(createElement(CompanyDisclosedSalary, { company: c })));
  expect(html.match(/ data-ms-count=""/g) ?? []).toHaveLength(c.disclosed ? 1 : 0);
  return html.replace(' data-ms-count=""', "");
};

/** CM-04(2026-09-29) 의도된 공시 카드 변경 — 지주회사 본사 공시의 note 문구(같은 폭 교체)만.
 *  2026-10-30 A8: HD한국조선해양(중간지주 본사 1,543명) 추가. */
const CM04_HOLDING_NOTE_CHANGE: Record<string, { before: string; now: string }> = Object.fromEntries(
  (
    [
      ["posco", "524"],
      ["ecopro", "185"],
      ["cuckoo", "82"],
      ["hd-ksoe", "1,543"],
    ] as const
  ).map(([id, n]) => [
    id,
    {
      before: `직원 ${n}명 기준. 사업부문·성별로 공시된 1인평균급여액을 인원 가중 평균한 값(등기임원 제외).`,
      now: `본사 ${n}명 기준. 계열사·자회사를 제외한 1인평균급여액을 인원 가중 평균한 값(등기임원 제외).`,
    },
  ])
);

function metaOf(company: CompanyProfile) {
  const metadata = buildCompanyMetadata(companyMetadataInput(company));
  return {
    metadata,
    title: metadataTitleText(metadata.title),
    description: metadata.description ?? "",
  };
}

describe("L10' 적용 게이트 — 빌드 시점 KST 날짜", () => {
  it("2026-10-01 00:00 KST 부터 켜진다 (그 직전은 꺼짐) — 운영자 승인 적용일 = 10/1 예약 재빌드", () => {
    expect(COMPANY_META_DISCLOSED_DATE).toBe("2026-10-01");
    expect(COMPANY_META_DISCLOSED_FROM_MS).toBe(FROM.getTime());
    expect(isCompanyMetaDisclosedLive(BEFORE)).toBe(false);
    expect(isCompanyMetaDisclosedLive(FROM)).toBe(true);
    expect(isCompanyMetaDisclosedLive(LIVE)).toBe(true);
  });
});

describe("회사 <title> 불변 — 전 회사 고정 스냅샷", () => {
  it("스냅샷이 정본 회사 전체와 같은 집합이다", () => {
    expect(Object.keys(snapshot).sort()).toEqual(companies.map((c) => c.id).sort());
    expect(companies.length).toBeGreaterThanOrEqual(400);
  });

  it.each([
    ["적용 전", BEFORE],
    ["적용 후", LIVE],
  ])("%s: <title> 이 58b8876d 출력과 문자열 그대로 같다 (승인 예외 회사만 새 제목)", (_label, when) => {
    at(when);
    const changed: string[] = [];
    for (const c of companies) {
      const { title } = metaOf(c);
      expect(title, c.id).toBe(expectedTitle(c.id));
      expect(companyPageTitleAndDescription(c).title, c.id).toBe(expectedTitle(c.id));
      if (title !== snapshot[c.id]) changed.push(c.id);
    }
    // 고정본과 다른 회사 = 위 네 목록 그대로 — 다른 회사 제목은 한 글자도 바뀌지 않았다
    expect(changed.sort()).toEqual([...new Set([...Object.keys(APPROVED_TITLE_CHANGES), ...Object.keys(PAY_TABLE_CORRECTED_TITLES), ...Object.keys(PUBLIC_PAY_TITLES), ...Object.keys(BONUS_TITLES)])].sort());
    expect(Object.keys(BONUS_TITLES).sort()).toEqual([...COMPANY_BONUS_TITLE_IDS].sort());
    // 성과급이 든 제목은 금액을 그대로 둔다 — 종전 제목에서 두 낱말만 다르다
    for (const [id, bonusTitle] of Object.entries(BONUS_TITLES)) {
      const before = PAY_TABLE_CORRECTED_TITLES[id] ?? PUBLIC_PAY_TITLES[id] ?? snapshot[id];
      expect(bonusTitle.replace("·성과급", "").replace("만원 연봉표", "만원 직급별 연봉표"), id).toBe(before);
    }
    expect(Object.keys(PUBLIC_PAY_TITLES).sort()).toEqual([...PUBLIC_PAY_IDS].sort());
  });
});

describe("B34 승인 예외(2026-11-01 승인 목록 8번) — 코트라 제목·LIG 새 이름", () => {
  it("예외 키는 kotra(titleName·titleFigures)와 상호 변경 회사 lig-nex1(nameChange)에만 있다", () => {
    expect(companies.filter((c) => c.titleName !== undefined).map((c) => c.id)).toEqual(["kotra"]);
    expect(companies.filter((c) => c.titleFigures !== undefined).map((c) => c.id)).toEqual(["kotra"]);
    expect(companies.filter((c) => c.nameChange).map((c) => c.id)).toEqual(["lig-nex1"]);
    // 검색 별칭은 CompanyNarrative 본문 문단으로도 렌더된다 — kotra 는 넣지 않는다(광고 위 줄 불변)
    expect(companies.find((c) => c.id === "kotra")!.aliases).toBeUndefined();
  });

  it.each([
    ["적용 전", BEFORE],
    ["적용 후", LIVE],
  ])("%s: kotra 제목은 '코트라'·수치 없음(43자), og·twitter·RSS 제목도 같고 description·회사명은 그대로", (_label, when) => {
    at(when);
    const kotra = companies.find((c) => c.id === "kotra")!;
    expect(kotra.name.ko).toBe("KOTRA"); // H1·본문 회사명
    const { metadata, title, description } = metaOf(kotra);
    expect(title).toBe("코트라 연봉 2026 (KOTRA) — 신입 초봉·직급별 연봉표 | 머니샐러리");
    expect(title.length).toBe(43);
    expect(title).not.toContain("만원"); // 자체 추정 수치 없음
    expect(metadata.openGraph?.title).toBe(title);
    expect(metadata.twitter?.title).toBe(title);
    expect(companyPageTitleAndDescription(kotra)).toEqual({ title, description });
    // titleName·titleFigures 는 description 을 바꾸지 않는다(제목 전용)
    const plain = { ...companyMetadataInput(kotra), titleName: undefined, titleFigures: undefined };
    expect(description).toBe(buildCompanyMetadata(plain).description);
    expect(description.startsWith("KOTRA 연봉 자체 추정치:")).toBe(true);
    // keywords 는 '코트라 연봉' 하나만 더한다 — 검색 전용 별칭(companySearchAliases, RL-03 2026-11-02)을 뺀 입력끼리 비교
    type MetaInput = Parameters<typeof buildCompanyMetadata>[0];
    const keywordsOf = (input: MetaInput) =>
      String(buildCompanyMetadata({ ...input, searchAliases: undefined }).keywords).split(", ");
    const plainKeywords = keywordsOf(plain);
    expect(keywordsOf(companyMetadataInput(kotra))).toEqual([...plainKeywords, "코트라 연봉"]);
    // 검색 전용 별칭은 그 뒤 꼬리에만 — '코트라 연봉' 은 이미 있어 한 번만 남는다(companyAliases.test 가 목록을 고정)
    expect(String(metadata.keywords).split(", ")).toEqual([
      ...plainKeywords,
      "코트라 연봉",
      "코트라 초봉",
      "대한무역투자진흥공사 연봉",
      "대한무역투자진흥공사 초봉",
    ]);
  });

  it("lig-nex1: 제목은 현재 상장명(구 사명)·수치 없음, 적용 후 description 은 변경일 머리 문장 + 150자 안, 적용 전 description 은 고정본 그대로", () => {
    const lig = companies.find((c) => c.id === "lig-nex1")!;
    expect(lig.name.ko).toBe("LIG넥스원"); // H1·본문 회사명
    expect(lig.nameChange?.currentListedName).toBe("LIG디펜스앤에어로스페이스");
    expect(lig.nameChange?.changedAt).toBe("2026-03-31");
    const expected = "LIG디펜스앤에어로스페이스(구 LIG넥스원) 연봉 2026 — 신입 초봉·직급별 연봉표 | 머니샐러리";

    at(LIVE);
    const { metadata, title, description } = metaOf(lig);
    expect(title).toBe(expected);
    expect(metadata.openGraph?.title).toBe(title);
    expect(metadata.twitter?.title).toBe(title);
    expect(description.startsWith("2026-03-31 LIG넥스원에서 상호 변경. 연봉 자체 추정치: 신입 6,700만원, ")).toBe(true);
    expect(description.length).toBeLessThanOrEqual(COMPANY_DESCRIPTION_MAX_CHARS);
    expect(description).toContain("로그인 없이");
    expect(description.endsWith(" 공시 평균연봉 1억 1,000만원(2025 사업연도).")).toBe(true);
    expect(metadata.openGraph?.description).toBe(description);
    expect(companyPageTitleAndDescription(lig)).toEqual({ title, description });

    at(BEFORE);
    expect(metaOf(lig).title).toBe(expected);
    expect(metaOf(historicalCompanies.find((c) => c.id === "lig-nex1")!).description).toBe(pre.descriptions["lig-nex1"]);
  });
});

describe("적용 후 description — 150자·A7'·COMP-06·NV-8", () => {
  it("전 회사: 150자 이하, '로그인 없이' 포함, 페이지별 날짜·'최신' 단정 없음, 자체 추정치 표시 유지", () => {
    at(LIVE);
    const lengths: number[] = [];
    for (const c of companies) {
      const { description } = metaOf(c);
      lengths.push(description.length);
      expect(description.length, `${c.id}: ${description}`).toBeLessThanOrEqual(
        COMPANY_DESCRIPTION_MAX_CHARS
      );
      // 성과급을 확인한 회사는 '로그인 없이' 꼬리 대신 그 사실 한 줄(2026-12-26, 제목에 성과급이 든 회사는 companyPay/below 의 meta 도 — 12-27)
      expect(description, c.id).toContain(COMPANY_BONUS_LINES[c.id]?.meta ?? companyPayBelowNotes.get(c.id)?.meta ?? "로그인 없이");
      expect(description, c.id).not.toMatch(/업데이트|최신/);
      expect(description, c.id).toContain("자체 추정치");
      // 첫 구절은 회사명 — 상호 변경 회사만 '{변경일} {회사명}에서 상호 변경.' 이 앞선다(B34)
      expect(description.startsWith(nameChangeLead(c) || c.name.ko), c.id).toBe(true);
    }
    expect(Math.max(...lengths)).toBeLessThanOrEqual(150);
  });

  it("og:title = <title>, og:description = meta description (twitter 도 같게)", () => {
    at(LIVE);
    for (const c of companies) {
      const { metadata, title, description } = metaOf(c);
      expect(metadata.openGraph?.title, c.id).toBe(title);
      expect(metadata.openGraph?.description, c.id).toBe(description);
      expect(metadata.twitter?.title, c.id).toBe(title);
      expect(metadata.twitter?.description, c.id).toBe(description);
    }
  });

  it("rss-companies.xml 은 페이지 title·description 을 그대로 쓴다 (적용 후 문구 포함)", async () => {
    at(LIVE);
    const xml = await (await rssCompaniesGET()).text();
    // 상장사 쪽(/salary-db/listed/…)도 같은 피드에 있다(2026-12-26, rssCompanies.test.ts)
    const items = xml.split("<item>").slice(1).filter((item) => !item.includes("/salary-db/listed/"));
    expect(items).toHaveLength(companies.length);
    const escapeXml = (text: string) => escapeHtml(text).replace(/&#x27;/g, "&apos;");
    for (const c of companies) {
      const { title, description } = metaOf(c);
      expect(companyPageTitleAndDescription(c), c.id).toEqual({ title, description });
      const item = items.find((text) => text.includes(`<link>https://www.moneysalary.com/salary-db/${c.id}</link>`));
      expect(item, c.id).toContain(`<title>${escapeXml(title)}</title>`);
      expect(item, c.id).toContain(`<description>${escapeXml(description)}</description>`);
    }
  });
});

describe("L10' 공시 평균연봉 후미 — 대상 판정과 문구", () => {
  const eligible = companies.filter((c) => companyMetaDisclosedFigure(c));

  it(`대상 수 실측 — 조건 4개(공시 원문·${COMPANY_META_DISCLOSED_FISCAL_YEAR} 사업연도·산정치 제외·제목 범위)`, () => {
    // 2026-09-25 실측 164곳(계획 추정 ≈140). DART 재수집·데이터 변경으로 달라질 수 있어 범위로 건다.
    console.log(`[L10'] 공시 평균연봉 description 대상 ${eligible.length}곳 / 전체 ${companies.length}곳`);
    expect(eligible.length).toBeGreaterThanOrEqual(120);
    expect(eligible.length).toBeLessThanOrEqual(220);
    for (const c of eligible) {
      // 급여 공시를 옮긴 공공기관은 공시 평균을 그대로 싣는다 — 평균 근속이 길어 시니어(6~10년차) 추정보다 높은 것이 정상이다
      const publicPay = getPublicPay(c.id);
      if (publicPay) {
        expect(companyMetaDisclosedFigure(c), c.id).toEqual({ avgSalaryManwon: Math.round(publicPay.years[0][2] / 10), fiscalYear: "2025" });
        if (c.disclosed) expect(c.disclosed.avgSalaryManwon, c.id).toBe(Math.round(publicPay.years[0][2] / 10));
        continue;
      }
      const d = c.disclosed!;
      expect(isOfficialDisclosureUrl(d.sourceUrl), c.id).toBe(true);
      expect(d.fiscalYear, c.id).toBe("2025");
      expect(d.basis, c.id).not.toBe("computed");
      const input = companyMetadataInput(c);
      const avgWon = d.avgSalaryManwon * 10_000;
      expect(avgWon, c.id).toBeGreaterThanOrEqual(input.averageSalary!);
      expect(avgWon, c.id).toBeLessThanOrEqual(input.seniorSalary!);
    }
  });

  it("대상 회사만 후미에 공시 평균연봉(카드 헤드라인과 같은 값·표기)이 붙고, 첫 구절은 자체 추정치 그대로", () => {
    at(LIVE);
    const eligibleIds = new Set(eligible.map((c) => c.id));
    let withSuffix = 0;
    for (const c of companies) {
      const { description } = metaOf(c);
      const m = description.match(SUFFIX_RE);
      if (!eligibleIds.has(c.id)) {
        expect(description, c.id).not.toContain("공시 평균연봉");
        continue;
      }
      withSuffix++;
      expect(m, `${c.id}: ${description}`).not.toBeNull();
      const figure = companyMetaDisclosedFigure(c)!;
      expect(m![1], c.id).toBe(formatManwonKorean(figure.avgSalaryManwon));
      expect(m![2], c.id).toBe(figure.fiscalYear);
      if (c.disclosed) expect(figure.avgSalaryManwon, c.id).toBe(c.disclosed.avgSalaryManwon);
      // 후미 삽입 — 자체 추정치 구절 뒤, 맨 끝
      expect(description.indexOf("공시 평균연봉"), c.id).toBeGreaterThan(
        description.indexOf("자체 추정치")
      );
      // 상호 변경 회사는 머리 문장이 회사명을 담아 뒤 구절의 회사명을 뺀다(B34 — 150자 상한)
      const lead = nameChangeLead(c);
      expect(
        description.startsWith(lead ? `${lead}연봉 자체 추정치:` : getPublicPay(c.id) ? `${c.name.ko} 연봉: 신입 초임 ` : `${c.name.ko} 연봉 자체 추정치:`),
        c.id
      ).toBe(true);
    }
    expect(withSuffix).toBe(eligible.length);
  });

  it("판정 규칙 — 보도 인용·과년도·산정치·범위 밖·깨진 URL 은 제외, 알리오 하위 도메인·경계값은 포함", () => {
    const salary = (entry: number, senior: number) =>
      ({
        entry: { base: entry, incentive: { target: 0, max: 0, avgAmount: 0 } },
        junior: { base: entry, incentive: { target: 0, max: 0, avgAmount: 0 } },
        senior: { base: senior, incentive: { target: 0, max: 0, avgAmount: 0 } },
        lead: { base: senior, incentive: { target: 0, max: 0, avgAmount: 0 } },
        executive: { base: senior, incentive: { target: 0, max: 0, avgAmount: 0 } },
      }) as unknown as CompanyProfile["salary"];
    const base = {
      avgSalaryManwon: 8000,
      fiscalYear: "2025",
      source: "x",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=1",
    };
    const s = salary(60_000_000, 100_000_000);
    const fig = (disclosed: CompanyProfile["disclosed"], sal = s) =>
      companyMetaDisclosedFigure({ salary: sal, disclosed });

    expect(fig({ ...base })).toEqual({ avgSalaryManwon: 8000, fiscalYear: "2025" });
    expect(fig({ ...base, basis: "reported" })).not.toBeNull();
    expect(fig({ ...base, sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do" })).not.toBeNull();
    expect(fig({ ...base, sourceUrl: "https://alio.go.kr/x" })).not.toBeNull();
    // 경계값(신입 = 공시, 시니어 = 공시)은 포함
    expect(fig({ ...base, avgSalaryManwon: 6000 })).not.toBeNull();
    expect(fig({ ...base, avgSalaryManwon: 10000 })).not.toBeNull();

    expect(fig({ ...base, sourceUrl: "https://www.newsis.com/view/1" })).toBeNull();
    expect(fig({ ...base, sourceUrl: "https://dart.fss.or.kr.evil.example/x" })).toBeNull();
    expect(fig({ ...base, sourceUrl: "not a url" })).toBeNull();
    expect(fig({ ...base, sourceUrl: undefined })).toBeNull();
    expect(fig({ ...base, fiscalYear: "2024" })).toBeNull();
    expect(fig({ ...base, fiscalYear: "2024/25 회계연도(2025년 5월 결산)" })).toBeNull();
    expect(fig({ ...base, basis: "computed" })).toBeNull();
    expect(fig({ ...base, avgSalaryManwon: 5999 })).toBeNull();
    expect(fig({ ...base, avgSalaryManwon: 10001 })).toBeNull();
    expect(fig({ ...base, avgSalaryManwon: 0 })).toBeNull();
    expect(fig(undefined)).toBeNull();
    expect(companyMetaDisclosedFigure({ disclosed: base })).toBeNull();
  });

  it("긴 회사명·억 단위 수치여도 150자 안 — 꼬리 문구를 줄이고 후미는 유지", () => {
    at(LIVE);
    const meta = buildCompanyMetadata({
      id: "example",
      name: "가나다라마바사아자차카타파하(가나다라마바사)",
      averageSalary: 88_000_000,
      juniorSalary: 105_000_000,
      seniorSalary: 175_000_000,
      leadSalary: 228_000_000,
      hasCareerLevels: true,
      disclosedAverage: { avgSalaryManwon: 11_400, fiscalYear: "2025" },
    });
    const description = meta.description ?? "";
    expect(description.length).toBeLessThanOrEqual(COMPANY_DESCRIPTION_MAX_CHARS);
    expect(description.endsWith(" 공시 평균연봉 1억 1,400만원(2025 사업연도).")).toBe(true);
    expect(description).toContain("로그인 없이");
  });
});

describe("적용 전 빌드 — bd68d860(병합 전 main) 출력과 바이트 동일", () => {
  it("고정본이 정본 회사 전체와 같은 집합이다", () => {
    const ids = historicalCompanies.map((c) => c.id).sort();
    expect(Object.keys(pre.descriptions).sort()).toEqual(ids);
    expect(Object.keys(pre.salaryFaqSha256).sort()).toEqual(ids);
    const disclosedIds = historicalCompanies.filter((c) => c.disclosed).map((c) => c.id).sort();
    expect(Object.keys(pre.disclosedSources).sort()).toEqual(disclosedIds);
    expect(Object.keys(pre.cardSha256).sort()).toEqual(disclosedIds);
  });

  // 대조에서 뺀 회사 목록이 실제로 달라진 회사와 정확히 같아야 한다 — 필요 없는 예외가 남으면 그 회사의 뜻밖의 변경을 놓친다
  it("고정본 대조에서 뺀 회사는 값이 실제로 달라진 회사뿐이다", () => {
    at(BEFORE);
    const disclosed = historicalCompanies.filter((c) => c.disclosed);
    const ids = (list: CompanyProfile[]) => list.map((c) => c.id).sort();
    expect(ids(historicalCompanies.filter((c) => metaOf(c).description !== pre.descriptions[c.id]))).toEqual(
      [...Object.keys(PAY_TABLE_CORRECTED_TITLES), ...Object.keys(PUBLIC_PAY_TITLES), ...PAY_TABLE_DESCRIPTION_ONLY, ...DATA_DATE_ONLY].sort()
    );
    expect(ids(disclosed.filter((c) => sha256(withFixtureIntro(renderCard(c))) !== pre.cardSha256[c.id]))).toEqual(
      [...new Set([...CARD_NOTE_CHANGED_AFTER_FIXTURE, ...DISCLOSED_VALUE_CORRECTED_AFTER_FIXTURE, ...Object.keys(CM04_HOLDING_NOTE_CHANGE)])].sort()
    );
    expect(ids(disclosed.filter((c) => c.disclosed!.source !== pre.disclosedSources[c.id]))).toEqual(
      [...DISCLOSED_SOURCE_CHANGED_AFTER_FIXTURE].sort()
    );
  });

  it("description·og·twitter·RSS description 이 전 회사 bd68d860 출력과 같다", () => {
    at(BEFORE);
    for (const c of historicalCompanies.filter((x) => !(x.id in PAY_TABLE_CORRECTED_TITLES) && !(x.id in PUBLIC_PAY_TITLES) && !PAY_TABLE_DESCRIPTION_ONLY.has(x.id) && !DATA_DATE_ONLY.has(x.id))) {
      const { metadata, description } = metaOf(c);
      expect(description, c.id).toBe(pre.descriptions[c.id]);
      expect(metadata.openGraph?.description, c.id).toBe(pre.descriptions[c.id]);
      expect(metadata.twitter?.description, c.id).toBe(pre.descriptions[c.id]);
      expect(companyPageTitleAndDescription(c).description, c.id).toBe(pre.descriptions[c.id]);
      // 종전 꼬리 형식 — 고정본이 병합 전 문구임을 한 번 더 확인
      expect(description, c.id).not.toContain("로그인 없이");
      expect(description, c.id).not.toContain("공시 평균연봉");
      expect(description, c.id).toMatch(
        /업데이트 기준으로 확인하세요\.$|2026년 최신 기준으로 확인하세요\.$|협상 팁을 확인하세요\.$/
      );
    }
  });

  it("A4' 게이트 — 공시 카드 HTML 이 bd68d860 렌더와 같고, 출처 줄은 '출처: ' + 종전 출처 문구(주입 꼬리 포함)", () => {
    at(BEFORE);
    let injected = 0;
    for (const c of historicalCompanies.filter((x) => ![...CARD_NOTE_CHANGED_AFTER_FIXTURE, ...DISCLOSED_VALUE_CORRECTED_AFTER_FIXTURE].includes(x.id))) {
      const d = c.disclosed;
      if (!d) continue;
      // 데이터 출처 문구 자체가 병합 전과 같다 — 꼬리는 표시 단계(게이트 뒤)에서만 뺀다
      expect(d.source, c.id).toBe(pre.disclosedSources[c.id]);
      const html = renderCard(c);
      // CM-04(2026-09-29)·A8(hd-ksoe): 지주회사 본사 공시 4곳은 note 한 줄만 같은 폭 지주회사 문구로 바뀌었다 — 종전 note 로
      // 되돌린 HTML 이 고정본과 같아야 한다(카드의 나머지는 바이트 동일). 고정본은 재생성하지 않는다.
      const holdingNote = CM04_HOLDING_NOTE_CHANGE[c.id];
      const comparable = withFixtureIntro(holdingNote ? html.replace(holdingNote.now, holdingNote.before) : html);
      if (holdingNote) expect(html, c.id).toContain(holdingNote.now);
      expect(sha256(comparable), c.id).toBe(pre.cardSha256[c.id]);
      const oldSource = escapeHtml(pre.disclosedSources[c.id]);
      if (d.sourceUrl) {
        expect(html, c.id).toContain("출처: <a href=");
        expect(html, c.id).toContain(`>${oldSource}<svg`);
      } else {
        expect(html, c.id).toContain(`출처: ${oldSource}</p>`);
      }
      expect(html, c.id).not.toContain("출처(공시 원문):");
      if (d.basis) {
        injected++;
        expect(d.source.endsWith(DART_INJECTED_SOURCE_TAIL), c.id).toBe(true);
        expect(html, c.id).toContain("OpenDART 수집");
      }
    }
    expect(injected).toBeGreaterThan(150); // 2026-12-27 공시 평균을 바로잡은 회사만큼 줄었다
  });

  it("A4' 게이트 — 적용 전 회사 연봉 FAQ 가 고정본의 출처 문구를 그대로 인용한다", () => {
    // 답 문장은 2026-12-25 에 짧게 고쳐 쓰였다(y27CompanyFaqNumbers.test.ts) — 여기서는 출처 표시 규칙만 본다.
    at(BEFORE);
    for (const c of historicalCompanies.filter((x) => !DISCLOSED_SOURCE_CHANGED_AFTER_FIXTURE.includes(x.id))) {
      const faq = buildCompanySalaryFaq(c);
      if (c.disclosed) {
        expect(faq[0].answer, c.id).toContain(`공시 인용 출처: ${pre.disclosedSources[c.id]}. `);
      }
    }
  });

  it("페이지 수정일은 전 회사 max(데이터일, FAQ 검수일, 급여 사실·제목이 바뀐 회사는 그날) 그대로 — 적용일로 오르지 않는다", () => {
    at(BEFORE);
    for (const c of historicalCompanies) {
      const changed = companyPayBelowNotes.has(c.id) || COMPANY_AVERAGE_CORRECTED_IDS.has(c.id);
      // 제목에 성과급이 들어간 23곳은 제목을 바꾼 날(COMPANY_BONUS_TITLE_DATE)이 따로 있다
      const retitled = COMPANY_BONUS_TITLE_IDS.has(c.id) ? COMPANY_BONUS_TITLE_DATE.getTime() : 0;
      const expected = Math.max(new Date(c.lastUpdated).getTime(), COMPANY_FAQ_REVIEW_DATE.getTime(), changed ? COMPANY_PAY_FACTS_DATE.getTime() : 0, retitled);
      expect(companyPageModified(c).getTime(), c.id).toBe(expected);
    }
  });
});

describe("대상 회사 페이지 수정일 승격 — sitemap lastmod · RSS pubDate", () => {
  const META_DAY = new Date(COMPANY_META_DISCLOSED_DATE).getTime();

  it("적용 후: 대상 회사만 적용일(2026-10-01)로, 비대상은 종전 값 그대로", () => {
    let bumped = 0;
    for (const c of companies) {
      const before = companyPageModified(c, BEFORE).getTime();
      const after = companyPageModified(c, LIVE).getTime();
      if (companyMetaDisclosedFigure(c)) {
        bumped++;
        expect(after, c.id).toBe(Math.max(before, META_DAY));
        expect(after, c.id).toBeGreaterThanOrEqual(META_DAY);
      } else {
        expect(after, c.id).toBe(before);
      }
    }
    expect(bumped).toBe(companies.filter((c) => companyMetaDisclosedFigure(c)).length);
  });

  it("salary·disclosed 없는 부분 객체는 대상이 아니다 (종전 규칙 그대로)", () => {
    expect(companyPageModified({}, LIVE).toISOString()).toBe(COMPANY_FAQ_REVIEW_DATE.toISOString());
    // 검수일(COMPANY_FAQ_REVIEW_DATE)보다 늦은 자료일이면 자료일을 쓴다
    expect(companyPageModified({ lastUpdated: "2027-02-01" }, LIVE).toISOString().slice(0, 10)).toBe(
      "2027-02-01"
    );
  });

  it("rss-companies.xml: 적용일과 후속 데이터 수정일을 반영해 최신순으로 정렬한다", async () => {
    at(LIVE);
    const xml = await (await rssCompaniesGET()).text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => ({
      id: m[1].match(/<guid[^>]*>https:\/\/www\.moneysalary\.com\/salary-db\/([^<]+)<\/guid>/)![1],
      pubDate: m[1].match(/<pubDate>([^<]+)<\/pubDate>/)![1],
    })).filter((item) => !item.id.startsWith("listed/"));
    expect(new Set(items.map((item) => item.id))).toEqual(new Set(companies.map((c) => c.id)));
    const companyById = new Map(companies.map((c) => [c.id, c]));
    for (const item of items) {
      expect(item.pubDate, item.id).toBe(companyPageModified(companyById.get(item.id)!, LIVE).toUTCString());
    }
    for (let index = 1; index < items.length; index++) {
      const previous = items[index - 1], current = items[index];
      const previousTime = Date.parse(previous.pubDate), currentTime = Date.parse(current.pubDate);
      expect(previousTime).toBeGreaterThanOrEqual(currentTime);
      if (previousTime === currentTime) expect(previous.id < current.id).toBe(true);
    }
  });

  it("sitemap.ts 는 회사 객체를 통째로 companyPageModified 에 넘긴다 (대상 판정이 salary·disclosed 를 읽는다)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/app/sitemap.ts"), "utf8");
    expect(src).toMatch(/allCompanies\.forEach\(\(company: CompanyProfile\) =>/);
    expect(src).toContain("lastModified: companyPageModified(company)");
  });
});

describe("A4' 공시 카드 출처 라벨·출처 문구 — 적용 후, 줄 길이 불변 이하", () => {
  it("라벨 규칙: 주입 카드 '출처(공시 원문):', 수기 원문 '원문:', 보도 '보도:', 링크 없음 '출처:'", () => {
    const dart = "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=1";
    expect(disclosedSourceLabel({ basis: "reported", sourceUrl: dart })).toBe("출처(공시 원문):");
    expect(disclosedSourceLabel({ basis: "computed", sourceUrl: dart })).toBe("출처(공시 원문):");
    expect(disclosedSourceLabel({ sourceUrl: dart })).toBe("원문:");
    expect(disclosedSourceLabel({ sourceUrl: "https://www.alio.go.kr/item/x" })).toBe("원문:");
    expect(disclosedSourceLabel({ sourceUrl: "https://www.newsis.com/view/1" })).toBe("보도:");
    expect(disclosedSourceLabel({})).toBe("출처:");
    // 수기 카드 라벨은 종전 '출처:'와 같은 글자 수(한글 2 + 콜론) — 출처 문구를 줄일 수 없는 카드
    expect("원문:".length).toBe("출처:".length);
    expect("보도:".length).toBe("출처:".length);
  });

  it("출처 문구 표시 규칙: 적용 후에만 DART 주입 꼬리를 끝에서 뺀다, 그 밖의 문구는 그대로", () => {
    const injected = `${INJECTED_SOURCE_SAMPLE}${DART_INJECTED_SOURCE_TAIL}`;
    expect(DART_INJECTED_SOURCE_TAIL).toBe(" — OpenDART 수집");
    expect(displayedDisclosedSource(injected, false)).toBe(injected);
    expect(displayedDisclosedSource(injected, true)).toBe(INJECTED_SOURCE_SAMPLE);
    // 꼬리가 끝에 있지 않은 문구(수기 큐레이션)는 건드리지 않는다
    const curated = "연합뉴스 보도 — OpenDART 수집 자료 인용";
    expect(displayedDisclosedSource(curated, true)).toBe(curated);
    // 기본값 = 빌드 시각 게이트
    at(BEFORE);
    expect(displayedDisclosedSource(injected)).toBe(injected);
    at(LIVE);
    expect(displayedDisclosedSource(injected)).toBe(INJECTED_SOURCE_SAMPLE);
  });

  it("전 공시 카드: 새 라벨 + 표시 문구, 동일 데이터의 게이트 전 출처 줄보다 길어지지 않는다", () => {
    at(LIVE);
    let injected = 0;
    for (const c of companies) {
      const d = c.disclosed;
      if (!d) continue;
      const html = renderCard(c);
      const label = disclosedSourceLabel(d);
      const shown = displayedDisclosedSource(d.source, true);
      expect(html, c.id).toContain(`${label} <a href=`);
      expect(html, c.id).toContain(`>${escapeHtml(shown)}<svg`);
      expect(`${label} ${shown}`.length, c.id).toBeLessThanOrEqual(
        `출처: ${d.source}`.length
      );
      if (d.basis) {
        injected++;
        expect(d.source.endsWith(DART_INJECTED_SOURCE_TAIL), c.id).toBe(true);
        expect(shown, c.id).not.toContain("OpenDART 수집");
        expect(html, c.id).not.toContain("OpenDART 수집");
        expect(label, c.id).toBe("출처(공시 원문):");
      } else {
        expect(shown, c.id).toBe(d.source);
      }
    }
    expect(injected).toBeGreaterThan(200);
  });

  it("회사 연봉 FAQ: 현재 데이터의 출처 표시만 바뀌고 게이트 전후 다른 문장은 같다", () => {
    for (const c of companies) {
      at(BEFORE);
      const before = buildCompanySalaryFaq(c);
      at(LIVE);
      const faq = buildCompanySalaryFaq(c);
      const d = c.disclosed;
      if (!d) {
        expect(faq, c.id).toEqual(before);
        continue;
      }
      const shown = displayedDisclosedSource(d.source, true);
      expect(faq[0].answer, c.id).toContain(`공시 인용 출처: ${shown}. `);
      if (d.basis) expect(faq[0].answer, c.id).not.toContain("OpenDART 수집");
      // Compare both gates using the same current data, independently of historical snapshots.
      const restored = faq.map((item, i) =>
        i === 0
          ? {
              ...item,
              answer: item.answer.replace(
                `공시 인용 출처: ${shown}. `,
                `공시 인용 출처: ${d.source}. `
              ),
            }
          : item
      );
      expect(restored, c.id).toEqual(before);
    }
  });
});
