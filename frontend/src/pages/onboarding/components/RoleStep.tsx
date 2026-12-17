import { Keyboard, Sparkles } from 'lucide-react';
import type { Draft } from '@/types';
import BigChoice from './BigChoice';

const ROLE_OPTIONS = [
  {
    value: 'developer',
    title: '저는 개발자예요',
    description: '다른 개발자도, 다른 직군의 분도 만날 수 있어요.',
    Icon: Keyboard,
  },
  {
    value: 'non-developer',
    title: '저는 개발자가 아니에요',
    description: 'GitHub 인증을 마친 개발자를 소개해 드려요.',
    Icon: Sparkles,
  },
] as const;

export default function RoleStep({
  role,
  pickAndGo,
}: {
  role: Draft['role'];
  pickAndGo: (patch: Draft) => void;
}) {
  return (
    <>
      <div className="grid gap-2.5">
        {ROLE_OPTIONS.map(({ value, title, description, Icon }) => (
          <BigChoice
            key={value}
            title={title}
            description={description}
            icon={<Icon className="size-5" aria-hidden="true" />}
            selected={role === value}
            onPick={() =>
              pickAndGo(
                value === 'non-developer'
                  ? { role: value, preference: '개발자' }
                  : { role: value },
              )
            }
          />
        ))}
      </div>
      <p className="footnote mt-5 text-left">
        개발자는 가입 후 내 정보에서 GitHub 인증을 마쳐야 추천을 받을 수 있어요.
      </p>
    </>
  );
}
