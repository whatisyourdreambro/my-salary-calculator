// 대기업 연봉 순위(/salary-db/ranking)의 광고 아래 블록만 그리는 병렬 라우트 — salary-db/layout.tsx 의 {below} 자리(PageFooterAds 뒤)에 들어간다.
// 주소·메타데이터는 모두 본 쪽(src/app/salary-db/ranking/page.tsx)이 정한다.
// ★ 지우지 말 것: 짝이 되는 @below 쪽이 없으면 화면 안 이동 때 Next 가 앞 쪽의 @below 내용을 그대로 남긴다.
import BigCompanyRankingMore from "@/components/BigCompanyRankingMore";

export const dynamic = "force-static";

export default function RankingBelow() {
  return <BigCompanyRankingMore />;
}
