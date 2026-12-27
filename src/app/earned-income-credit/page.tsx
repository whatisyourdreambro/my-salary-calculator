// src/app/earned-income-credit/page.tsx

import type { Metadata } from "next";
import EarnedIncomeCreditContent from "./EarnedIncomeCreditContent";
import EitcArticle from "./EitcArticle";
import { EARNED_INCOME_CREDIT_FAQ } from "./faq";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbLd, faqLd, softwareApplicationLd } from "@/lib/structuredData";

// 제목은 찾는 말('근로장려금 계산기', '산정표 2027', '조건', '지급액')로, 설명은 금액 보기부터. 신청기간·지급일은 /guides/earned-income-credit-2026 의 제목이 맡는다.
// 금액은 src/lib/eitc.ts 의 값이다(eitc2027.test.ts 가 견준다).
const DESCRIPTION =
 "2026년에 1,400만원 번 단독가구 101만 6천원, 3,900만원 맞벌이 61만 2천원. 국세청 산정표로 2027년 3월·5월·9월에 신청할 근로장려금을 계산합니다. 2027년 소득은 최대 360만원입니다.";

export const metadata: Metadata = buildPageMetadata({
 title: "근로장려금 계산기 2027 — 산정표·조건·지급액",
 description: DESCRIPTION,
 path: "/earned-income-credit",
 keywords: [
  "근로장려금 계산기",
  "근로장려금 계산기 2027",
  "근로장려금 산정표",
  "근로장려금 산정표 2027",
  "근로장려금 조건",
  "근로장려금 지급액",
  "근로장려금 맞벌이",
  "근로장려금 홑벌이",
  "근로장려금 단독가구",
  "근로장려금 알바",
 ],
});

export default function EarnedIncomeCreditPage() {
 const breadcrumb = breadcrumbLd([
  { name: "홈", path: "/" },
  { name: "근로장려금 계산기", path: "/earned-income-credit" },
 ]);

 // 화면 FAQ 와 같은 배열(faq.ts) — 마크업 문항이 본문에 그대로 있어야 한다 (B15 META-02)
 const faq = faqLd(EARNED_INCOME_CREDIT_FAQ);

 // breadcrumb 은 위에서 이미 주입 — SoftwareApplication 만 추가 (BreadcrumbList 중복 금지)
 const app = softwareApplicationLd({
  name: "근로장려금 계산기",
  description: DESCRIPTION,
  url: "/earned-income-credit",
 });

 return (
  <main className="w-full min-h-screen bg-canvas">
   <JsonLd data={breadcrumb} />
   <JsonLd data={faq} />
   <JsonLd data={app} />
   <EarnedIncomeCreditContent>
    <EitcArticle />
   </EarnedIncomeCreditContent>
   <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
    <ShareSection contentType="tool" />
   </div>
  </main>
 );
}
