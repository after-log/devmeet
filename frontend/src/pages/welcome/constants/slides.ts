import type { SceneName } from '@/components/pixel/PageScene';

export type IntroSlideData = {
  title: string;
  lead: [string, string];
  closing?: string;
  scene: SceneName;
};

export const SLIDES: IntroSlideData[] = [
  {
    title: '개발자와의 소개팅',
    lead: [
      '같은 일을 해서 더 잘 통하는 사람도',
      '다른 일을 해서 더 궁금한 사람도',
    ],
    closing: '서로의 하루가 궁금해지는 만남',
    scene: 'welcome',
  },
  {
    title: '한눈에 보이는 GitHub 인증',
    lead: ['본인 계정 인증을 마친 개발자의', '이름 옆에 표시되는 초록색 배지'],
    scene: 'profile',
  },
  {
    title: '하루 세 명, 나와 잘 맞는 사람',
    lead: ['연애 가치관과 생활 습관을 고려해', '매일 세 명씩 소개'],
    scene: 'discover',
  },
  {
    title: '마음이 통하면 찌릿',
    lead: ['내가 좋아요를 보낸 사람도', '나를 좋아한다는 걸 알게 된 순간'],
    scene: 'like',
  },
];
