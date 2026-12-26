// 상장사 목록(/salary-db/listed)의 마지막 광고 아래 — 새로 더한 상장사들(업종별로 접음).
// ★ 지우지 말 것: 짝이 되는 @below 쪽이 없으면 화면 안 이동 때 Next 가 앞 쪽의 @below 내용을 그대로 남긴다.
import ListedMoreCompanies from "@/components/ListedMoreCompanies";

export const dynamic = "force-static";

export default function ListedIndexBelow() {
  return <ListedMoreCompanies />;
}
