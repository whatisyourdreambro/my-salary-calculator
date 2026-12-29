// 잠깐 떴다 사라지는 알림 — 놀이 쪽들이 저마다 갖고 있던 것을 모았다. 움직임과 자리는 공유 알림(.share-toast)과 같다: 화면 가운데 아래.
// 상자는 늘 있고 글만 바뀐다(화면 읽기 도구가 놓치지 않게). 지우는 시각은 부르는 쪽이 정한다.
export default function Toast({ text }: { text: string | null }) {
  return (
    <div role="status">
      {text && <p key={text} className="share-toast fixed bottom-20 left-1/2 z-[100] -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-gray-900 px-6 py-3 text-sm font-bold text-white shadow-2xl">{text}</p>}
    </div>
  );
}
