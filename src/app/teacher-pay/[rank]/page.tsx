// /teacher-pay/principal — 교감·교장 월급. 글은 src/data/rankPay, 틀과 광고 자리는 src/components/RankPayPage.tsx.
import { RankPayPage, rankMetadata, rankParams, type RankPageProps } from "@/components/RankPayPage";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => rankParams("teacher");
export const generateMetadata = (props: RankPageProps) => rankMetadata("teacher", props);

export default function TeacherRankPage(props: RankPageProps) {
  return RankPayPage({ family: "teacher", ...props });
}
