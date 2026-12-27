// 독립 페이지 YMYL 사실 정정 회귀 가드 (2026-09-27 R8 B-standalone-facts)
//
// 1) /savings-interest-2026 — 청년도약계좌 신규 가입 종료(2025-12-31, 조세특례제한법 제91조의22·금융위원회
//    2026-06-15 보도자료), 후속 청년미래적금(2026-06-22 출시, 금융위원회·서민금융진흥원: 만 19~34세·월 최대 50만원·
//    3년·이자소득 비과세 — 조특법 제91조의25). 정부기여금은 2027년부터 6%/15%/25%(금융위원회 2026-12-03, 2026년 가입자에게도 소급).
// 2) /health-checkup-2026 — 암검진 실시기준(보건복지부고시 제2025-220호) 제10·11조: 대장암·자궁경부암 공단 전액,
//    그 외 공단 90%+본인 10%, 의료급여·보험료 하위 50%는 본인 0원. 수검 기한은 해당 연도(건강검진 실시기준
//    제8조①, 암검진 실시기준 제6조). 5대/6대 표기 통일(폐암 포함 6대).
// 3) /samsung-negotiation-2026 — 5/20 잠정합의·5/22~27 투표(투표율 95.5%·찬성 73.7%)·5/27 조인식(삼성전자 뉴스룸),
//    평균 6.2%(기본 4.1%+성과 2.1%)·3월 급여부터 소급(보도 기준). src/data/seedCompanies.ts 와 같은 값.
// 4) /chuseok-bonus-2026 — 연휴(9/24~26) 뒤 히어로 '추석 앞두고'→'추석 전후로'(날짜 불변).
//
// 광고 위 문구는 줄 수 불변 폭 맞춤이다. 320~1440px 1px 간격 + 1536·1920px 에서 요소 높이와 광고 top 이
// 4ef59a4b 빌드와 같음을 확인했다. 아래 문자열을 다시 바꿀 때는 같은 방식으로 폭을 맞추고 전 폭을 다시 잴 것:
//   - 음절 구조가 같은 교체(청년도약계좌→청년미래적금, 추석 앞두고→추석 전후로, 5대→6대)는 syllables 가드.
//   - 문단 끝 구절 교체(건강검진 히어로 끝, 삼성 쟁점 1 카드 끝)는 끝 구절 전체 폭만 맞으면 된다(끝 구절이 한 줄에
//     들어가느냐만 줄 수를 정한다) — 측정 폭 차 +0.22px / −0.30px.
//   - 1줄↔2줄 전환만 있는 목록·표 셀(적금 목록 기여금 줄 +0.03px, 비용 표 셀 −0.08px)은 옛 문구와 같은 1px 폭 구간.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { seedCompanies } from "@/data/seedCompanies";
import { FIXED_RERATE, getThreshold } from "@/app/calc/samsung-bonus/model";
import { PS_HISTORY } from "@/app/calc/sk-hynix-bonus/psData";
import { OPI1_MAX_RATE } from "@/app/calc/samsung-bonus/opiData";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import { SAVINGS_KINDS } from "@/lib/guides/youthSavingsFigures2027";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";

const readSrc = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const flat = (s: string) => s.replace(/\s+/g, " ");
/** 한글 음절 수 목록(띄어쓰기 단위) — 단어별 폭 고정 확인용 */
const syllables = (s: string) => s.split(" ").map((w) => [...w].length);

describe("/savings-interest-2026 청년미래적금(청년도약계좌 신규 가입 종료 반영)", () => {
  const src = flat(readSrc("src/app/savings-interest-2026/page.tsx"));
  const client = flat(readSrc("src/app/savings-interest-2026/SavingsInterestClient.tsx"));

  it("광고 위 목록은 청년미래적금이고 옛 청년도약계좌 조건(5년·144만원)이 없다", () => {
    expect(src).toContain(
      "<li><strong>청년미래적금</strong> (만 19~34세): 월 50만원·3년, 기여금 6~25%, 비과세</li>",
    );
    expect(src).not.toContain("기여금 월 최대 6만원, 비과세"); // 2026년 우대형 12% 의 값 — 2027년부터 틀린다
    expect(src).not.toContain("정부기여금 최대 144만원");
    expect(src).not.toContain("<strong>청년도약계좌</strong>");
    expect(src).toContain("정기예금 + 청년미래적금(자격 시) + 채권 ETF");
    expect(src).not.toContain("청년도약계좌(자격 시)");
    // 계산기 체크박스는 2026-10-04 배포가 상품 나열 대신 세율 0% 가정 문구로 바꿨다(정본) — 옛 상품명이 돌아오지 않게만 고정.
    expect(client).toContain("이자 전액 비과세 조건 적용 (세율 0% 가정)");
    expect(client).not.toContain("청년도약계좌");
  });

  it("광고 위 자격 문구는 옛 문구와 단어별 음절 수가 같다", () => {
    const now = /정기예금 \+ (청년[^+]*?) \+ 채권 ETF/.exec(src)?.[1] ?? "";
    expect(syllables(now)).toEqual(syllables("청년도약계좌(자격 시)"));
  });

  it("기여금 비율은 목록·FAQ·청년미래적금 글의 셈이 모두 같다(2027년)", () => {
    const list = /월 (\d+)만원·3년, 기여금 (\d+)~(\d+)%, 비과세/.exec(src);
    const faq = /월 최대 (\d+)만원·3년 만기, 2027년 기여금 (\d+)%\(일반형\), (\d+)%\(우대형\), (\d+)%\(지방 중소기업\) \+ 이자소득 비과세/.exec(src);
    const percents = SAVINGS_KINDS.map(({ percent }) => percent);
    expect(list?.slice(1).map(Number)).toEqual([50, percents[0], percents.at(-1)]);
    expect(faq?.slice(1).map(Number)).toEqual([50, ...percents]);
  });

  it("접힌 FAQ: 청년미래적금 조건·도약계좌 종료·ISA·청년형 장기펀드·조합 예탁금(조특법) 정정", () => {
    expect(src).toContain(
      "② 청년미래적금(만 19~34세): 월 최대 50만원·3년 만기, 2027년 기여금 6%(일반형), 15%(우대형), 25%(지방 중소기업) + 이자소득 비과세.", // 종전 답보다 길면 펼쳤을 때 아래 배너가 내려간다(2026-12-27, 1,123폭에서 같거나 짧음)
    );
    expect(src).toContain("청년도약계좌는 2025년 12월 31일로 신규 가입이 끝나 기존 가입자만 유지됩니다");
    // ISA 문장은 2026-10-04 배포 문구가 정본(의무가입기간 3년·농어민형 포함) — 같은 사실의 R8 문장은 재기반 때 뺐다.
    expect(src).toContain("순이익 200만원(서민형·농어민형 400만원)까지 비과세, 초과분 9.9% 분리과세(지방세 포함)");
    expect(src).toContain("③ 청년형 장기집합투자증권저축(비과세가 아닌 납입액 40% 소득공제, 2025년 12월 31일로 신규 가입 종료)");
    expect(src).toContain("2026년 가입분 5%·2027년 이후 가입분 9% 분리과세(조세특례제한법 제89조의3)");
    // 2026-10-08 원래 세션 대조 A2: 비과세 요건은 농·어·임업인 조합원 또는 총급여 7천만원(종합소득 6천만원) 이하, 농특세 1.4% 별도
    expect(src).toContain("농·어·임업인 조합원이거나 총급여 7천만원(종합소득 6천만원) 이하이면 2028년 가입분까지 비과세(농어촌특별세 1.4%는 별도)");
    expect(src).not.toContain("조합원 자격 또는 총급여 7천만원 이하");
    expect(src).not.toContain("② 청년도약계좌(만 19~34세): 5년 만기");
    expect(src).not.toContain("연 2천만원 한도 비과세, 200만원 초과분");
  });

  // 2026-11-15 N2-app-pages-13(app-pages-b06-F03): 광고 위 목록(GuideMidAd ↔ InArticleAd)의 두 줄도 접힌 FAQ 와 맞춘다.
  // 청년형 장기펀드는 비과세가 아니라 납입액 40% 소득공제이고 2025-12-31 로 신규 가입 종료(SBS Biz 2025-12-19 일몰 보도),
  // 조합 예탁금 비과세는 2026년부터 소득 요건(총급여 7천만원·종합소득 6천만원 이하 또는 농·어·임업인 조합원)이 붙는다.
  // 두 줄 모두 옛 줄보다 좁다(사이트 글꼴 advance 폭으로 계산: 조합 예탁금 줄 352.3 → 342.3px, 장기펀드 줄 300.5 → 289.2px).
  // 패키지 문구 '3천만원 비과세 (소득 요건)'은 옛 줄보다 넓어(368.6px) li 폭 352.5~368.5px(뷰포트 약 414~430px)에서
  // 한 줄이 늘어나므로 쓰지 않는다.
  it("광고 위 목록 — 장기펀드는 40% 소득공제(가입 종료), 조합 예탁금은 조건부 비과세", () => {
    expect(src).toContain("<li><strong>장기집합투자증권저축</strong>: 40% 소득공제 (가입 종료)</li>");
    expect(src).toContain("<li><strong>조합 예탁금</strong> (농협·신협·새마을금고): 3천만원 조건부 비과세</li>");
    expect(src).not.toContain("펀드 형식 비과세");
    expect(src).not.toContain("1인 3천만원 한도 비과세");
    expect(src).not.toContain("3천만원 비과세 (소득 요건)");
    // 옛 줄 대비 폭 하한 가드: 한글 음절 수가 같거나 적고 글자 수가 적다
    const hangul = (s: string) => [...s].filter((c) => /[가-힣]/.test(c)).length;
    expect(hangul("3천만원 조건부 비과세")).toBe(hangul("1인 3천만원 한도 비과세"));
    expect([..."3천만원 조건부 비과세"].length).toBeLessThan([..."1인 3천만원 한도 비과세"].length);
    expect(hangul("40% 소득공제 (가입 종료)")).toBeLessThan(hangul("펀드 형식 비과세 (소득 조건)"));
  });

  // 2026-09-27 정정일 고정 → 2026-11-15 목록 정정으로 실제 수정일 갱신(옛 기대값 교체).
  // 사이트맵 ROUTE_OVERRIDES·콘텐츠 검토 원장은 통합 단계(N2-app-pages-19)가 같은 날로 맞춘다.
  it("modifiedTime 은 마지막 정정일(2026-12-27)", () => {
    expect(src).toContain('modifiedTime: "2026-12-27"');
  });
});

describe("/health-checkup-2026 암검진 본인부담·수검 기한·6대 암 표기", () => {
  const src = flat(readSrc("src/app/health-checkup-2026/page.tsx"));

  // 2026-09-30 R8-B 메타 분리 때 동결했던 제목·설명을 운영자 승인(답 6)으로 2026-11-01 1회 교정했다(STR-06).
  // 본문·FAQ·비용 표와 같은 기준(6대 암, 대장·자궁경부 0원, 하위 50%·의료급여 0원, 12/31 기한)이다.
  it("제목·설명은 승인된 1회 교정 값(6대 암·본인부담 0~10%·12/31 기한)이고 옛 5대 암 10% 문구가 없다", () => {
    expect(src).toContain('title: "2026 국민건강검진 — 직장인 무료 검진 + 6대 암검진 본인부담 0~10%"');
    expect(src).toContain(
      '"직장가입자 일반검진 사무직 격년·비사무직 매년 100% 무료, 수검 기한 12월 31일. 6대 암검진 본인부담: 대장·자궁경부 0원, 위·간·유방·폐 10%(보험료 하위 50%·의료급여 0원). 대상자 조회·예약·미수검 과태료(최대 1,000만원) 정리."',
    );
    expect(src).toContain('"6대 암검진",');
    expect(src).not.toContain("5대 암검진 본인부담 10%");
    expect(src).not.toContain("5대 암(위·대장·간·유방·자궁경부) 본인부담 10%");
    expect(src).not.toContain('"5대 암검진",');
    expect(src).not.toContain("운영자 승인 대기");
    // 사이트 검색 색인 설명도 같은 기준
    const searchIndex = flat(readSrc("src/lib/searchIndex.ts"));
    expect(searchIndex).toContain('description: "직장인 무료 검진 + 6대 암검진 본인부담 0~10%"');
    expect(searchIndex).not.toContain("5대 암검진 본인부담 10%");
  });

  // 본문 첫 문단(InArticleAd 위, 문단 중간)은 6대 암 전부를 90%/10% 로 말하던 문장을 더 짧게 정정했다(2026-11-01 STR-06).
  // 줄 수가 늘지 않도록 전체가 더 짧고, 새 단어 중 옛 문단의 가장 긴 단어보다 긴 것이 없다.
  it("광고 위 본문: 6대 암 일괄 90%/10% 문장 대신 본인 10%(일부 0원) — 더 짧고 더 긴 단어 없음", () => {
    const before = "90% 공단 + 10% 본인 부담입니다.";
    const after = "본인 10%(일부 0원).";
    expect(src).toContain(`간·유방·자궁경부·폐 등 6대 암)은 ${after} 직장가입자`);
    expect(src).not.toContain(before);
    expect([...after].length).toBeLessThan([...before].length);
    const longest = (s: string) => Math.max(...syllables(s));
    expect(longest(after)).toBeLessThanOrEqual(longest(before));
  });

  it("접힌 FAQ 의 새 글자는 사이트 글꼴 서브셋 안이다('多' 대신 '많음')", () => {
    expect(src).toContain("회사 종합검진(연 1회 지원 사례 많음)은");
    expect(src).not.toContain("지원 사례 多");
  });

  it("광고 위 대상자 카드 제목은 6대 암(본문·설명의 폐암 포함 목록과 일치)", () => {
    expect(src).toContain('type: "암검진 (6대 암)"');
    expect(src).not.toContain('type: "암검진 (5대 암)"');
    expect(src).toContain("폐암은 만 54~74세 고위험군 2년 1회");
    expect(syllables("암검진 (6대 암)")).toEqual(syllables("암검진 (5대 암)"));
  });

  it("비용 표: 대장·자궁경부 0원, 보험료 하위 50% 0원 — '차상위계층 무료'는 기준이 아니다", () => {
    expect(src).toContain('cost: "위·간·유방: 10%, 대장·자궁경부는 0원, 보험료 하위 50%는 0원"');
    // 표 셀·FAQ 문자열에 옛 기준(차상위계층 무료)이 남지 않는다(파일 머리 주석의 정정 설명은 제외)
    expect(src).not.toContain("의료급여수급권자·차상위계층");
    expect(src).not.toContain("차상위계층 무료)");
    expect(src).not.toContain("차상위계층은 전액 무료");
  });

  it("히어로: 5월 시즌 문구 대신 12/31 마감(해당 연도 수검)", () => {
    expect(src).toContain("과태료(최대 1,000만원)가 부과될 수 있음. 12/31 마감 전 수검 권장.");
    expect(src).not.toContain("6~7월 시즌 내 완료 권장");
    expect(src).toContain("2026 검진 마감 12월 31일");
    expect(src).not.toContain("5~7월 검진 시즌");
  });

  it("접힌 FAQ 도 같은 기준(대장·자궁경부 공단 전액, 하위 50%·의료급여 0원)", () => {
    expect(src).toContain("대장암(분변잠혈검사)·자궁경부암 검진은 공단이 전액 부담해 본인부담이 없습니다");
    expect(src).toContain("암검진 본인부담 0~10%(대장·자궁경부 0원, 보험료 하위 50%는 전 암종 0원)");
    expect(src).not.toContain("본인 부담 약 8,000~15,000원");
  });

  it("원발행일을 유지하고 제목·설명·본문을 정정한 11/1 수정일 3곳이 같다", () => {
    expect(src).toContain('publishedTime: "2026-05-22"');
    expect(src).toContain('modifiedTime: "2026-12-25T00:00:00+09:00"');
    expect(src).toContain('modifiedDate: "2026-12-25T00:00:00+09:00"');
    expect(src).toContain('<PublishedMeta publishedDate="2026-05-22" updatedDate="2026-12-25"');
  });
});

describe("/samsung-negotiation-2026 2026 임금협약 타결 결과(5/27 가결)", () => {
  const raw = readSrc("src/app/samsung-negotiation-2026/page.tsx");
  const src = flat(raw);
  const samsung = seedCompanies.find((c) => c.id === "samsung-electronics")!;

  it("회사 데이터(seedCompanies)와 같은 가결일·찬성률·인상률 구성", () => {
    expect(samsung.description).toContain("2026-05-27 조합원 투표 가결, 찬성 73.7%");
    expect(samsung.description).toContain("Base-up 4.1% + 성과인상률 평균 2.1%");
    expect(src).toContain("평균 6.2%(기본인상률 4.1% + 성과인상률 평균 2.1%)");
    expect(src).toContain("투표율 95.5%, 찬성 73.7%로 가결");
    // 세 숫자를 페이지에서 읽어 더한다: 기본 4.1 + 성과 2.1 = 평균 6.2
    const [, total, base, merit] = /평균 ([\d.]+)%\(기본인상률 ([\d.]+)% \+ 성과인상률 평균 ([\d.]+)%\)/.exec(src)!.map(Number);
    expect(base + merit).toBeCloseTo(total, 10);
  });

  it("메타·히어로 배지·쟁점 카드가 협상 전 시점 문구가 아니다", () => {
    expect(src).toContain('title: "삼성전자 2026 임금협상 타결 - 평균 6.2% 인상, 2027년 교섭 상황"');
    expect(src).not.toContain("5월 12일 본격 시작, 인상률·OPI·복지 핵심 쟁점");
    expect(src).toContain('<time dateTime="2026-05-27">2026년 5월 27일 임금협약 가결</time>');
    expect(src).not.toContain("본격 협상 시작</time>");
    expect(src).toContain("노조는 7%, 회사는 6.2%를 냈고 평균 6.2%로 타결됐습니다. 기본 4.1%, 평가분 평균 2.1%입니다.");
    expect(src).not.toContain("노조 요구안 상향 가능성");
    expect(src).not.toContain("합의선 추정: 5.0~6.5%");
    expect(src).toContain('modifiedTime: "2026-12-25"');
    expect(src).toContain('<PublishedMeta publishedDate="2026-05-12" updatedDate="2026-12-25"');
  });

  it("접힌 FAQ: 소급은 3월 급여부터(1월 1일자 아님), 결과 날짜 명시", () => {
    expect(src).toContain("2026년 3월 급여부터 소급 적용됩니다(보도 기준)");
    expect(src).toContain("5월 20일 고용노동부 장관 중재 교섭에서 잠정합의안이 나왔습니다");
    expect(src).not.toContain("소급 적용은 1월 1일자입니다");
    expect(src).not.toContain("잠정합의가 6~8월에 이뤄지면");
  });

  // 2026-09-30 후속 정정(R8-B 후속, dedupe 12 — 번들 S09 에서 옮긴 사실): 협상 시작은 5월 12일이 아니라 2025-12-11 상견례·12-16
  // 1차 본교섭(파이낸셜뉴스 2026-05-27 일지 보도), 특별경영성과급 재원은 노사가 합의한 사업성과의 10.5%·지급 조건 200조/100조
  // (파이낸셜뉴스 2026-09-27 보도), SK하이닉스 PS 는 psData 정본 값.
  it("접힌 FAQ·요약: 협상 시작은 2025년 12월 11일 상견례·12월 16일 1차 본교섭이고 '5월 12일 본격 본교섭'이 없다", () => {
    expect(src).toContain("2026년 임금교섭은 2025년 12월 11일 상견례와 12월 16일 1차 본교섭으로 시작됐습니다");
    expect(src).toContain("2025년 12월 11일 상견례");
    expect(src).not.toContain("5월 12일 본격 본교섭이 개시");
    expect(src).not.toContain("5월 12일 본격 시작");
    expect(src).toContain("5월 11~12일 1차 사후조정(13일 새벽 결렬)과 5월 18~20일 2차 사후조정이 결렬됐고");
    expect(src).toContain(
      "2025년 12월 11일 상견례·12월 16일 1차 본교섭 → 2월 19일 결렬·3월 3일 중노위 조정 중지 → 5월 11~12일·18~20일 사후조정 결렬 → 5월 20일 밤 고용노동부 장관 중재로 잠정합의",
    );
  });

  // 2026-10-23: 재원 표현을 'DS부문 영업이익의 10.5%'로 통일(한국경제 2026-10-07 https://www.hankyung.com/article/2026100792131).
  it("요약의 특별경영성과급: DS부문 영업이익의 10.5%·지급 조건이 정본(FIXED_RERATE·getThreshold)과 같다", () => {
    expect(src).toContain(`재원은 DS부문 영업이익의 ${FIXED_RERATE}%(상한 없음)이고`);
    expect(src).toContain(
      `2026~2028년 DS부문 연간 영업이익 ${getThreshold(2026)}조원·2029~2035년 ${getThreshold(2029)}조원 이상일 때만 지급됩니다`,
    );
    expect(src).not.toContain("사업성과의 10.5%");
    expect(src).toContain("200조원");
    expect(src).not.toContain("재원은 영업이익의 10.5%");
    expect([getThreshold(2028), getThreshold(2035)]).toEqual([getThreshold(2026), getThreshold(2029)]);
  });

  it("FAQ 인상률: 정해진 값만 적고, 이 페이지의 옛 추정 범위를 되풀이하지 않는다", () => {
    expect(src).toContain("2026년 임금협약의 평균 인상률은 6.2%(기본인상률 4.1% + 성과인상률 평균 2.1%)입니다(보도 기준)");
    expect(src).not.toContain("합의선을 5.0~6.5%로 추정");
    expect(src).not.toContain("실제 타결은 그 범위 안이었습니다");
  });

  // 2026-09-30 WP-02(SJ-09(c) 잔여): OPI 는 기본급의 배수가 아니라 연봉 대비 %(상한 50%), TAI 는 월 기본급 대비 %·반기 지급.
  // 근거: /guides/samsung-opi-tai-complete-2026 표(정본 opiData OPI1_MAX_RATE)·대법원 2021다248299 판결. 접힌 details 라 광고 위 높이 0.
  // 2026-09-30 WP-02 리뷰 정정: 위 판결과 그 보도는 재원을 사업부 EVA(경제적 부가가치)의 20%로 적고(사이트 가이드 표도 EVA),
  // 영업이익 기반이라는 보도와 엇갈려 공식 출처가 없다. 그래서 '사업부 영업이익 기반' 구절은 답에서 빼고, 다시 들어오지 않게 막는다.
  it("접힌 FAQ OPI·TAI: OPI 는 연봉 대비 %(상한 = 정본 OPI1_MAX_RATE), 기본급의 배수가 아니다", () => {
    expect(OPI1_MAX_RATE).toBe(50);
    expect(src).toContain(
      `OPI는 연 1회, 연봉 대비 %(상한 ${OPI1_MAX_RATE}%)로 지급되고, TAI는 월 기본급 대비 %로 반기마다 지급됩니다. 2026년 협상에서 노조가 요구한 것은 OPI 상한 폐지와 산정 기준 공개였고, 타결 뒤에도 두 제도는 그대로 따로 지급됩니다(보도 기준).`,
    );
    // 2026-12-25: 두 제도를 합치자는 요구는 보도가 없다(노조는 TAI 상한을 150%로 올리자고 했다 — 지디넷코리아 2025-09-02)
    expect(src).not.toContain("통합·단순화하자는 노조 요구");
    expect(src).not.toContain("OPI는 사업부 영업이익 기반");
    expect(src).not.toContain("기본급의 배수로 환산");
    expect(src).not.toContain("Operating Profit Incentive");
  });

  // 2026-10-23: 2024년 실적분 1,500% 는 'PS 1,000% + 특별성과급 500%' 합계다(뉴스핌 2025-02-07
  // https://www.newspim.com/news/view/20250207000985). 접힌 FAQ 라 구성을 그대로 적는다(광고 위 높이 0). 합계는 psData 정본과 같다.
  it("FAQ SK하이닉스 PS: psData PS_HISTORY 의 2024·2025 실적분 지급률과 같고, 2024년은 PS 1,000% + 특별성과급 500% 로 나눠 적는다", () => {
    const ps = (y: number) => PS_HISTORY.find((r) => r.year === y)?.psRatePct;
    expect(ps(2024)).toBe(1500);
    expect(ps(2025)).toBe(2964);
    expect(1000 + 500).toBe(ps(2024));
    expect(src).toContain(
      `2024년 실적분은 PS 1,000%와 특별성과급 500%(합계 기본급의 ${ps(2024)!.toLocaleString("en-US")}%), 2025년 실적분은 PS ${ps(2025)!.toLocaleString("en-US")}%(2026년 2월 5일 지급)였습니다(보도 기준)`,
    );
    expect(src).not.toContain("2024년 실적분은 기본급의 1,500%");
    expect(src).not.toContain("2024~2025년 호황기에는 기본급 기준 1,500% 수준");
  });

  it("광고 위 표는 타결 인상률로 계산하고, 주석은 3월 소급을 밝히며 1월 1일자 소급을 적지 않는다(2026-12-25)", () => {
    expect(src).toContain("※ 성과급 제외. 월 증가는 평균 6.2% 기준이며 3월 급여부터 소급.");
    expect(src).not.toMatch(/협상 전 가정표|[567]% 인상</);
    expect(src).not.toContain("합의 후 1월 1일자 소급 적용");
    expect(src).toContain("평균 6.2% 인상(기본 4.1%+성과 2.1%)으로 타결.");
  });

  it("타결 결과 요약은 마지막 광고(HomeTopAd) 아래에만 있다", () => {
    const lastAd = raw.lastIndexOf("<HomeTopAd />");
    const summary = raw.indexOf("2026 임금협약 타결 결과 (5월 27일 가결)");
    expect(lastAd).toBeGreaterThan(0);
    expect(summary).toBeGreaterThan(lastAd);
    // 요약 뒤에는 광고가 없다
    expect(raw.slice(summary)).not.toMatch(/<(HomeTopAd|InArticleAd|GuideMidAd|CalcResultAd|MultiplexAd)\b/);
  });
});

describe("/chuseok-bonus-2026 연휴 이후 히어로 문구", () => {
  const src = flat(readSrc("src/app/chuseok-bonus-2026/page.tsx"));

  // B36 (운영자 승인 8, 2026-11-01): 10/19 에는 링크 상자(TopicNextSteps)만 추가됐다 — 화면·OG·Article
  // 수정일은 마지막 실질 수정일이고, 링크 검토일(10/19)은 그 날짜를 올리지 않는다(sitemapContentDates.test.ts).
  // B36 때 마지막 실질 수정은 본문(8/16)이 아니라 9/25 A18 계산 기준 변경이었다(간편 계산기의 calcBonusNet 결과).
  // 2026-11-03 R1 재착지 원장(RL-05): 접힌 FAQ 첫 답의 출처를 2026 경총 추석 조사로 바꾼 실질 수정 — 화면·OG·Article·
  //   sitemap 이 모두 11/3 이다(PAGE_VISIBLE_REVISION_DATES 예외 해제). 화면 날짜는 같은 10글자이고 숫자 폭은 더 좁다.
  it("계절 문구와 원발행일은 유지하고, 화면·OG·Article 수정일은 마지막 실질 수정일(2026-12-25 본문 정정)이다", () => {
    expect(src).toContain("추석 전후로 궁금한 돈 문제를");
    expect(src).not.toContain("추석 앞두고 궁금한");
    expect(syllables("추석 전후로")).toEqual(syllables("추석 앞두고"));
    expect(src).toContain('publishedTime: "2026-08-16"');
    expect(src).toContain('modifiedTime: "2026-12-25"');
    expect(src).toContain('modifiedDate: "2026-12-25"');
    expect(src).toContain('<PublishedMeta publishedDate="2026-08-16" updatedDate="2026-12-25"');
    expect(src).not.toContain('"2026-09-25"');
    expect(src).not.toContain("2026-10-19");
    expect(src).toContain("2026 추석 9/25(금) · 연휴 9/24~26 · 대체공휴일 없음");
    // 9/25 이후 계산 결과가 다시 바뀌면 이 쪽의 화면 수정일도 다시 검토해야 한다(사이트 소개 날짜 원칙).
    const mini = calcBonusNet(42_000_000, 1_000_000, DEFAULT_BONUS_CREDIT_RATE, true, INSURANCE_RATES_2026);
    expect(Math.round(mini.net), "추석 간편 계산기 기본값 결과가 바뀌면 수정일 재검토").toBe(769_810);
  });
});
