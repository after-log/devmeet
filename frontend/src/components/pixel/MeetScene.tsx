const sceneLabels = {
  welcome: '노트북 앞에 앉은 두 개발자 사이에서 뛰는 하트',
  profile: '개발자의 프로필에 초록색 인증 체크가 그려지는 모습',
  discover: '오늘의 추천 프로필 세 장이 차례로 올라오는 모습',
  like: '두 사람의 하트가 모인 뒤 대화 말풍선이 열리는 모습',
};

type Props = { name: keyof typeof sceneLabels; className?: string };

export default function MeetScene({ name, className = '' }: Props) {
  return (
    <picture className={`flex justify-center overflow-hidden ${className}`}>
      <source
        media="(prefers-reduced-motion: reduce)"
        srcSet={`/scenes/meet-pair/${name}.png`}
      />
      <img
        src={`/scenes/meet-pair/${name}.gif`}
        width="180"
        height="110"
        className="mx-auto block h-auto w-[min(100%,24dvh,180px)] [image-rendering:pixelated]"
        alt={sceneLabels[name]}
      />
    </picture>
  );
}
