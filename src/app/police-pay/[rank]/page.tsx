// /police-pay/[rank] — 경찰 계급별 월급. 글은 src/data/rankPay, 틀과 광고 자리는 src/components/RankPayPage.tsx.
import { RankPayPage, rankMetadata, rankParams, type RankPageProps } from "@/components/RankPayPage";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => rankParams("police");
export const generateMetadata = (props: RankPageProps) => rankMetadata("police", props);

export default function PoliceRankPage(props: RankPageProps) {
  return RankPayPage({ family: "police", ...props });
}
