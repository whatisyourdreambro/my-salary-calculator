import AutoShareSection from "@/components/AutoShareSection";

// 제목·설명·구조화 데이터는 page.tsx 에 있다(2026-12-26). 레이아웃은 맨 아래 공유 상자만 더한다.
export default function GlobalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <AutoShareSection contentType="page" maxWidth="5xl" />
    </>
  );
}
