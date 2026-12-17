import type { ReactNode } from 'react';
import type { OnboardingField } from '@/validation/profile';

/**
 * 프로필 만들기: 한 화면에 질문 하나.
 * 하나만 고르는 질문은 누르면 바로 다음으로 넘어가고, 쓰는 질문은 Enter로 넘어간다.
 */
type Question = {
  id:
    | 'role'
    | 'name'
    | 'body'
    | 'gender'
    | 'region'
    | 'work'
    | 'meeting'
    | 'contact'
    | 'preference'
    | 'habits'
    | 'photos'
    | 'intro';
  title: ReactNode;
  hint?: string;
  fields: OnboardingField[];
  /** 하나만 고르면 끝나는 질문: 고르는 즉시 다음 화면으로 */
  auto?: boolean;
  /** 개발자에게만 묻는 질문 */
  devOnly?: boolean;
};

export const QUESTIONS: Question[] = [
  {
    id: 'role',
    title: (
      <>
        개발자로
        <br />
        일하고 있나요?
      </>
    ),
    fields: ['role'],
    auto: true,
  },
  {
    id: 'name',
    title: '뭐라고 불러 드릴까요?',
    hint: '프로필에 보이는 이름이에요.',
    fields: ['name'],
  },
  { id: 'body', title: '나이와 키를 알려 주세요.', fields: ['age', 'height'] },
  {
    id: 'gender',
    title: '성별을 골라 주세요.',
    fields: ['gender'],
    auto: true,
  },
  {
    id: 'region',
    title: '어디에 살고 있나요?',
    hint: '가까운 사람을 먼저 소개해요.',
    fields: ['city', 'district'],
  },
  { id: 'work', title: '어떤 일을 하고 있나요?', fields: ['job', 'education'] },
  {
    id: 'meeting',
    title: (
      <>
        얼마나 자주
        <br />
        만나고 싶나요?
      </>
    ),
    fields: ['meeting'],
    auto: true,
  },
  {
    id: 'contact',
    title: (
      <>
        어떻게 연락하는 게
        <br />
        편한가요?
      </>
    ),
    fields: ['contact'],
    auto: true,
  },
  {
    id: 'preference',
    title: '어떤 직군의 분을 만나고 싶나요?',
    fields: [],
    auto: true,
    devOnly: true,
  },
  {
    id: 'habits',
    title: '생활 습관을 알려 주세요.',
    hint: '흡연, 음주, 종교를 하나씩 골라 주세요.',
    fields: ['smoking', 'drinking', 'religion'],
  },
  {
    id: 'photos',
    title: '사진을 올려 주세요.',
    hint: '얼굴이 잘 보이는 사진 3장 이상 · 첫 사진이 대표 사진이에요.',
    fields: ['photos'],
  },
  {
    id: 'intro',
    title: '나를 소개해 주세요.',
    hint: '함께 해 보고 싶은 데이트를 적어 보세요.',
    fields: ['intro'],
  },
];
