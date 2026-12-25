// Q&A 한 쪽의 마지막 광고 아래 — 그 글이 다루는 주제의 줄만. 주소·메타데이터·404 는 본 쪽(src/app/qna/[slug]/page.tsx)이 정한다.
import KeyFigures2027 from "@/components/KeyFigures2027";
import { getQnaBySlug } from "@/data/qnaData";
import { keyFigureTopics } from "@/lib/keyFigureTopics";

export const dynamic = "force-static";

export default async function QnaTermBelow({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getQnaBySlug(slug);
  if (!item) return null;
  return <KeyFigures2027 topics={keyFigureTopics(item.question, item.answer.conclusion, ...item.answer.details, item.answer.tip)} />;
}
