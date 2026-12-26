// /firefighter-pay/[rank] — 소방 계급별 월급. 글은 src/data/rankPay, 틀과 광고 자리는 src/components/RankPayPage.tsx.
import { RankPayPage, rankMetadata, rankParams, type RankPageProps } from "@/components/RankPayPage";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => rankParams("fire");
export const generateMetadata = (props: RankPageProps) => rankMetadata("fire", props);

export default function FirefighterRankPage(props: RankPageProps) {
  return RankPayPage({ family: "fire", ...props });
}
