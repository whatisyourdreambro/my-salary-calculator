// /civil-servant-pay/[rank] — 일반직 공무원 급수별 월급. 글은 src/data/rankPay, 틀과 광고 자리는 src/components/RankPayPage.tsx.
import { RankPayPage, rankMetadata, rankParams, type RankPageProps } from "@/components/RankPayPage";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => rankParams("general");
export const generateMetadata = (props: RankPageProps) => rankMetadata("general", props);

export default function CivilServantGradePage(props: RankPageProps) {
  return RankPayPage({ family: "general", ...props });
}
