import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import { usePerson } from '@/hooks/queries/recommendation/usePerson';
import { useOnboardingStore } from '@/pages/onboarding/stores/onboarding';
import SafetyDialog from '@/components/dialogs/SafetyDialog';
import { Link, matchPath, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, Ellipsis } from 'lucide-react';
import { Avatar } from '@/components/profile/Avatar';
import {
  isEditableProfileField,
  profileEditFields,
} from '@/pages/me/edit/fields';

const AppHeader = () => {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const user = useSessionUser();
  const profileRoute = ['/people/:id', '/likes/:id', '/chat/:id']
    .map((path) => matchPath(path, pathname))
    .find(Boolean);
  const person = usePerson(profileRoute?.params.id);
  const isChat = !!matchPath('/chat/:id', pathname);
  // 프로필 상세: 가운데 이름 제목, 아래 테두리 없이 사진으로 바로 이어진다
  const isPerson = !!matchPath('/people/:id', pathname);
  const isOnboarding = pathname === '/onboarding';
  const profileField = matchPath('/me/edit/:field', pathname)?.params.field;
  const PageTitle = pathname.startsWith('/me/') ? 'h1' : 'p';
  let detail: { title: string; parent: string } | undefined;

  if (isPerson) detail = { title: person?.name ?? '프로필', parent: '/today' };
  else if (matchPath('/likes/:id', pathname))
    detail = { title: '호감 상세', parent: '/likes' };
  else if (isChat) detail = { title: person?.name ?? '대화', parent: '/chat' };
  else if (matchPath('/match/:id', pathname))
    detail = { title: '매칭', parent: '/today' };
  else if (pathname === '/me/edit')
    detail = { title: '프로필 편집', parent: '/me' };
  else if (profileField && isEditableProfileField(profileField))
    detail = {
      title: profileEditFields[profileField].label,
      parent: state?.fromMe ? '/me' : '/me/edit',
    };
  else if (pathname === '/me/verification')
    detail = { title: '인증 관리', parent: '/me' };
  else if (pathname === '/me/verification/company')
    detail = { title: '회사 인증', parent: '/me/verification' };
  else if (pathname === '/me/verification/github')
    detail = { title: 'GitHub 인증', parent: '/me/verification' };
  else if (pathname === '/me/values')
    detail = { title: '나의 가치관', parent: '/me' };
  else if (pathname === '/admin')
    detail = { title: '운영자 관리', parent: '/me' };
  else if (isOnboarding)
    detail = {
      title: user?.profile ? '프로필 편집' : '프로필 만들기',
      parent: user?.profile ? '/me' : '/',
    };
  else if (pathname === '/apply') detail = { title: '신청하기', parent: '/' };
  else if (pathname === '/auth/verify')
    detail = { title: '이메일 확인', parent: '/auth/login' };
  else if (matchPath('/auth/:mode', pathname))
    detail = { title: '로그인', parent: '/' };

  const goBack = () => {
    if (!detail) return;
    const { step, setStep } = useOnboardingStore.getState();
    if (isOnboarding && step > 0) setStep(step - 1);
    else if (isOnboarding || pathname === '/apply') navigate(detail.parent);
    else if (profileField && !state?.fromMe && !state?.fromProfileEdit)
      navigate(detail.parent, { replace: true });
    else if (
      typeof window.history.state?.idx === 'number' &&
      window.history.state.idx > 0
    )
      navigate(-1);
    else navigate(detail.parent, { replace: true });
  };

  return (
    <header
      className={
        isPerson
          ? 'flex h-17 shrink-0 items-center gap-3 px-6 max-[480px]:h-15.5 max-[480px]:px-5'
          : 'flex h-17 shrink-0 items-center gap-3 border-b border-line px-6 max-[480px]:h-15.5 max-[480px]:px-5'
      }
    >
      {detail ? (
        <>
          <button
            type="button"
            className="grid size-10 shrink-0 place-items-center rounded-md text-fg-3 hover:bg-lift"
            aria-label="뒤로가기"
            onClick={goBack}
          >
            {isPerson ? (
              <ChevronLeft size={26} className="text-fg" />
            ) : (
              <ArrowLeft size={20} />
            )}
          </button>
          {isChat && person && <Avatar person={person} size={36} />}
          <div className="min-w-0 flex-1">
            <PageTitle
              className={
                isPerson
                  ? 'm-0 truncate text-center text-lg font-bold text-fg'
                  : 'm-0 truncate font-display text-sm font-semibold text-fg'
              }
            >
              {detail.title}
            </PageTitle>
            {isChat && person && (
              <p className="m-0 truncate text-[11px] text-fg-4">
                {person.job} · {person.location}
              </p>
            )}
          </div>
          {profileRoute && person && (
            <SafetyDialog key={pathname} id={person.id}>
              <button
                type="button"
                className="grid size-10 shrink-0 place-items-center rounded-md text-fg-3 hover:bg-lift"
                aria-label={isChat ? '대화 안전 설정' : '프로필 메뉴'}
              >
                <Ellipsis size={20} />
              </button>
            </SafetyDialog>
          )}
        </>
      ) : (
        <>
          <Link className="logo" to="/" aria-label="찌릿 홈">
            찌릿
            <span aria-hidden="true" />
          </Link>
        </>
      )}
    </header>
  );
};
export default AppHeader;
