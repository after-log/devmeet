import { Controller } from 'react-hook-form';
import { useSchemaForm } from '@/hooks/useSchemaForm';
import { createOnboardingFieldsSchema, type OnboardingField } from '@/validation/profile';
import { FormErrors } from '@/components/ui/form-errors';
import { ArrowRight, Check, Keyboard, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import ProfilePhotoFields from '@/components/ProfilePhotoFields';
import ProfileBuilt from '@/components/pixel/ProfileBuilt';
import SignupWelcome from '@/components/pixel/SignupWelcome';
import { useProfileMutations } from '@/hooks/queries/useProfileMutations';
import { useApp } from '../stores/app';
import {
  CONTACT,
  DRINKING,
  EDUCATION,
  GENDERS,
  MEETING,
  PREFERENCE,
  REGIONS,
  RELIGION,
  SMOKING,
  splitLocation,
} from '@/data/options';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { TagInput } from '@/components/ui/tag-input';
import type { Draft, Profile } from '@/types';

/**
 * 프로필 만들기: 한 화면에 질문 하나.
 * 하나만 고르는 질문은 누르면 바로 다음으로 넘어가고, 쓰는 질문은 Enter로 넘어간다.
 */
type Question = {
  id: string;
  title: ReactNode;
  hint?: string;
  fields: OnboardingField[];
  /** 하나만 고르면 끝나는 질문: 고르는 즉시 다음 화면으로 */
  auto?: boolean;
  /** 개발자에게만 묻는 질문 */
  devOnly?: boolean;
};

const QUESTIONS: Question[] = [
  {
    id: 'role',
    title: (
      <>
        어떤 인연을
        <br />
        찾고 있나요?
      </>
    ),
    hint: '나에게 맞는 사람을 소개하는 데 써요.',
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
  { id: 'gender', title: '성별을 골라 주세요.', fields: ['gender'], auto: true },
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
        연락은 어떤 리듬이
        <br />
        편한가요?
      </>
    ),
    fields: ['contact'],
    auto: true,
  },
  { id: 'preference', title: '어떤 사람을 만나고 싶나요?', fields: [], auto: true, devOnly: true },
  {
    id: 'habits',
    title: '생활 습관을 알려 주세요.',
    hint: '서로 맞는지 보는 데 써요.',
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
    hint: '추천받은 사람에게 보여요.',
    fields: ['intro'],
  },
];

const ROLE_OPTIONS = [
  {
    value: 'developer',
    title: '저는 개발자예요',
    description: '개발자와 비개발자를 소개받을 수 있어요.',
    Icon: Keyboard,
  },
  {
    value: 'non-developer',
    title: '개발자를 만나고 싶어요',
    description: '개발자 역할을 선택한 분을 소개해요.',
    Icon: Sparkles,
  },
] as const;

/** 크게 누르는 선택 카드. 이미 고른 것을 다시 눌러도 다음으로 넘어가게 버튼으로 만든다 */
const BigChoice = ({
  selected,
  onPick,
  title,
  description,
  icon,
}: {
  selected: boolean;
  onPick: () => void;
  title: string;
  description?: string;
  icon?: ReactNode;
}) => (
  <button type="button" className="big-choice" aria-pressed={selected} onClick={onPick}>
    {icon && <span className="big-choice-icon">{icon}</span>}
    <span className="min-w-0 flex-1">
      <strong>{title}</strong>
      {description && <small>{description}</small>}
    </span>
    <span className="big-choice-check" aria-hidden="true">
      {selected && <Check className="size-4" />}
    </span>
  </button>
);

const OnboardingPage = () => {
  const profileMutations = useProfileMutations();
  const navigate = useNavigate();
  const { user, draft, setDraft, step, setStep } = useApp();
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const photos = draft.photos ?? (draft.photo ? [draft.photo] : []);
  const questions = QUESTIONS.filter((q) => !q.devOnly || draft.role === 'developer');
  const index = Math.min(step, questions.length - 1);
  const question = questions[index];
  const last = index === questions.length - 1;
  const form = useSchemaForm(createOnboardingFieldsSchema(question.fields), {
    values: { ...draft, photos, tagsText: draft.tagsText ?? draft.tags?.join(', ') ?? '' },
  });
  // 오류 문구는 '다음'을 눌러 본 뒤부터 보여 준다
  const [attempted, setAttempted] = useState(false);
  const advanceTimer = useRef<number>(undefined);
  useEffect(() => {
    setAttempted(false);
    setError('');
    form.clearErrors();
    return () => window.clearTimeout(advanceTimer.current);
  }, [index, form.clearErrors]);
  const updatePhotos = (photos: string[]) => setDraft({ photos, photo: photos[0] ?? '' });
  const [built, setBuilt] = useState<Profile | null>(null);
  const welcomeKey = user ? `devmeet.welcomed.${user.id}` : '';
  const [welcome, setWelcome] = useState(() => {
    try {
      return !!user && !user.profile && !sessionStorage.getItem(welcomeKey);
    } catch {
      return false;
    }
  });
  if (!user) return <Navigate to="/" replace />;
  // 카카오로 처음 가입해 들어왔을 때 환영 장면을 한 번 보여 준다
  if (welcome && !user.profile && step === 0)
    return (
      <SignupWelcome
        name={draft.name}
        onContinue={() => {
          try {
            sessionStorage.setItem(welcomeKey, '1');
          } catch {
            // 저장 공간이 없으면 이번 화면에서만 닫는다
          }
          setWelcome(false);
        }}
      />
    );
  // 처음 가입한 회원이 저장을 마치면 '빌드 완료' 화면을 한 번 보여 준다
  if (built) return <ProfileBuilt profile={built} onContinue={() => navigate('/today')} />;
  if (user.profile && !saving) return <Navigate to="/me/edit" replace />;

  // 예전 형식("서울 성동구")도 고른 상태로 보이게 한다
  if (draft.city === undefined && draft.location) {
    const parts = splitLocation(draft.location);
    queueMicrotask(() => setDraft(parts));
  }

  const set = (key: keyof Draft, value: string) => {
    form.setValue(key as never, value as never, { shouldValidate: attempted });
    setDraft({ [key]: value } as Draft);
  };
  /** 고르고 잠깐 선택 표시를 보여 준 뒤 다음 화면으로 */
  const pickAndGo = (patch: Draft) => {
    for (const [key, value] of Object.entries(patch))
      form.setValue(key as never, value as never, { shouldValidate: true });
    setDraft(patch);
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => setStep(index + 1), 240);
  };

  const missing = (
    question.id === 'preference' ? (['preference'] as const) : question.fields
  ).filter((field) => {
    const value = form.getValues(field as never) as unknown;
    if (field === 'photos') return photos.length < 3;
    return value === undefined || value === null || String(value).trim() === '';
  }).length;

  const save = async () => {
    setSaving(true);
    try {
      const tags = (draft.tagsText ?? (draft.tags ?? []).join(', '))
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const { profile } = await profileMutations.saveProfile({
        ...draft,
        photos,
        location: `${draft.city} ${draft.district}`,
        preference: draft.role === 'non-developer' ? '개발자' : draft.preference,
        tags,
      });
      setBuilt(profile);
      toast('가입이 완료됐어요. 사진 승인 후 추천이 시작돼요.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const next = async (event?: FormEvent) => {
    event?.preventDefault();
    if (uploading || saving) return;
    setError('');
    setAttempted(true);
    if (!(await form.trigger(undefined, { shouldFocus: true }))) return;
    if (!last) return setStep(index + 1);
    await save();
  };

  const textInput = (
    key: 'name' | 'age' | 'height' | 'job',
    label: string,
    placeholder: string,
    { numeric = false, autoFocus = false } = {},
  ) => (
    <label className="big-field" htmlFor={key}>
      <span>{label}</span>
      <input
        id={key}
        type={numeric ? 'number' : 'text'}
        inputMode={numeric ? 'numeric' : 'text'}
        min={key === 'age' ? 19 : key === 'height' ? 100 : undefined}
        max={key === 'age' ? 80 : key === 'height' ? 250 : undefined}
        maxLength={key === 'name' ? 30 : 60}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete="off"
        enterKeyHint={last ? 'done' : 'next'}
        {...form.register(key, {
          // 비운 숫자 칸은 NaN 대신 '없음'으로 둔다
          setValueAs: numeric
            ? (v: string | number) => (v === '' || v == null ? undefined : Number(v))
            : undefined,
          onChange: (event) =>
            setDraft({
              [key]: numeric
                ? event.target.value === ''
                  ? undefined
                  : Number(event.target.value)
                : event.target.value,
            } as Draft),
        })}
      />
    </label>
  );

  const chips = (key: keyof Draft, label: string, options: readonly string[]) => (
    <Controller
      key={key}
      name={key as never}
      control={form.control}
      render={({ field }) => (
        <ChoiceGroup
          id={key}
          label={label}
          options={options}
          chips={options.length > 2}
          value={String(field.value ?? '')}
          onValueChange={(value) => {
            field.onChange(value);
            set(key, value);
          }}
        />
      )}
    />
  );

  const choices = (key: keyof Draft, options: readonly string[]) => (
    <div className="grid gap-2.5">
      {options.map((option) => (
        <BigChoice
          key={option}
          title={option}
          selected={draft[key] === option}
          onPick={() => pickAndGo({ [key]: option } as Draft)}
        />
      ))}
    </div>
  );

  const body: Record<string, ReactNode> = {
    role: (
      <>
        <div className="grid gap-2.5">
          {ROLE_OPTIONS.map(({ value, title, description, Icon }) => (
            <BigChoice
              key={value}
              title={title}
              description={description}
              icon={<Icon className="size-5" aria-hidden="true" />}
              selected={draft.role === value}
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
          개발자는 가입 뒤 내 정보에서 GitHub 인증을 할 수 있어요.
        </p>
      </>
    ),
    name: textInput('name', '이름', '예: 지원', { autoFocus: true }),
    body: (
      <div className="grid grid-cols-2 gap-3">
        {textInput('age', '나이', '19–80', { numeric: true, autoFocus: true })}
        {textInput('height', '키 (cm)', '예: 172', { numeric: true })}
      </div>
    ),
    gender: choices('gender', GENDERS),
    region: (
      <>
        <p className="chip-label">시·도</p>
        <div className="pick-grid">
          {Object.keys(REGIONS).map((city) => (
            <button
              key={city}
              type="button"
              className="pick-chip"
              aria-pressed={draft.city === city}
              onClick={() => {
                form.setValue('city', city, { shouldValidate: attempted });
                form.setValue('district', '', { shouldValidate: attempted });
                setDraft({ city, district: '' });
              }}
            >
              {city}
            </button>
          ))}
        </div>
        {draft.city && (
          <>
            <p className="chip-label mt-6">{draft.city}의 구·시</p>
            <div className="pick-grid">
              {(REGIONS[draft.city] ?? []).map((district) => (
                <button
                  key={district}
                  type="button"
                  className="pick-chip"
                  aria-pressed={draft.district === district}
                  onClick={() => pickAndGo({ district })}
                >
                  {district}
                </button>
              ))}
            </div>
          </>
        )}
      </>
    ),
    work: (
      <>
        {textInput('job', '하는 일', '예: 백엔드 개발자', { autoFocus: true })}
        {chips('education', '최종 학력', EDUCATION)}
      </>
    ),
    meeting: choices('meeting', MEETING),
    contact: choices('contact', CONTACT),
    preference: choices('preference', PREFERENCE),
    habits: (
      <>
        {chips('smoking', '흡연', SMOKING)}
        {chips('drinking', '음주', DRINKING)}
        {chips('religion', '종교', RELIGION)}
      </>
    ),
    photos: (
      <ProfilePhotoFields
        photos={photos}
        uploading={uploading}
        saving={saving}
        onChange={(next) => {
          updatePhotos(next);
          form.setValue('photos', next, { shouldValidate: attempted });
        }}
        uploadPhoto={profileMutations.photo}
        onUploadingChange={setUploading}
        onError={setError}
        showHint={false}
      />
    ),
    intro: (
      <>
        <label className="big-field" htmlFor="intro">
          <span className="flex justify-between">
            자기소개
            <span className="font-mono text-[11px] text-fg-4" aria-live="polite">
              {(draft.intro ?? '').length} / 1000
            </span>
          </span>
          <textarea
            id="intro"
            className="min-h-36"
            maxLength={1000}
            autoFocus
            placeholder="주말엔 뭘 하는지, 요즘 빠져 있는 것, 어떤 사람과 잘 맞는지 들려주세요."
            {...form.register('intro', {
              onChange: (event) => setDraft({ intro: event.target.value }),
            })}
          />
        </label>
        <div className="big-field">
          <label htmlFor="tags">나를 표현하는 태그 · 최대 5개</label>
          <Controller
            name="tagsText"
            control={form.control}
            render={({ field }) => (
              <TagInput
                id="tags"
                value={String(field.value ?? '')}
                placeholder="산책, 커피처럼 쓰고 Enter"
                onChange={(tagsText) => {
                  field.onChange(tagsText);
                  setDraft({ tagsText });
                }}
              />
            )}
          />
        </div>
      </>
    ),
  };

  return (
    <form className="onboard" onSubmit={next} noValidate>
      <div
        className="onboard-progress"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={questions.length}
        aria-valuenow={index + 1}
        aria-label="프로필 작성 단계"
      >
        <i style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>
      <div className="onboard-step" key={question.id}>
        <p className="eyebrow">
          {index + 1} / {questions.length}
        </p>
        <h2 className="onboard-hero">{question.title}</h2>
        {question.hint && <p className="onboard-lead">{question.hint}</p>}
        <div className="onboard-body">{body[question.id]}</div>
        <p className="error" role="alert">
          {error}
        </p>
        {attempted && <FormErrors errors={form.formState.errors} />}
      </div>
      {/* 하나만 고르는 질문은 누르면 넘어가므로, 이미 골라 둔 값이 있을 때만 다음 버튼을 보여 준다 */}
      {(!question.auto || missing === 0) && (
        <div className="onboard-actions">
          <button
            type="submit"
            className="btn full"
            disabled={uploading || saving}
            aria-disabled={missing > 0}
          >
            {saving ? (
              '저장 중…'
            ) : last ? (
              <>
                가입 완료 <ArrowRight className="ico" aria-hidden="true" />
              </>
            ) : (
              <>
                다음 <ArrowRight className="ico" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}
    </form>
  );
};
export default OnboardingPage;
