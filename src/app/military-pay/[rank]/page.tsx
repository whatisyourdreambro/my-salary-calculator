// /military-pay/[rank] — 군인 계급별 월급. 글은 src/data/rankPay, 틀과 광고 자리는 src/components/RankPayPage.tsx.
import { RankPayPage, rankMetadata, rankParams, type RankPageProps } from "@/components/RankPayPage";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => rankParams("military");
export const generateMetadata = (props: RankPageProps) => rankMetadata("military", props);

export default function MilitaryRankPage(props: RankPageProps) {
  return RankPayPage({ family: "military", ...props });
}
