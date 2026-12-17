import type { Person, Profile } from '@/types';

const demoRhythm = {
  meeting: '주말에 1–2번',
  contact: '바쁜 날에도 짧은 안부',
};

/** 추천 이유: 퍼센트 대신 같은 답을 한 항목으로 설명한다. */
export const reasonFor = (
  p: Person,
  me: Pick<Profile, 'meeting' | 'contact'> = demoRhythm,
) => {
  if (p.meeting === me.meeting && p.contact === me.contact)
    return '만나는 빈도와 연락하는 리듬이 비슷해요.';
  if (p.meeting === me.meeting) return '만나고 싶은 횟수가 잘 맞아요.';
  if (p.contact === me.contact) return '연락하는 리듬이 잘 맞아요.';
  return '서로의 새로운 일상을 알아가 보세요.';
};
