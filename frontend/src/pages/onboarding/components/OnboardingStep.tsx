import { Controller } from 'react-hook-form';
import { ChoiceGroup } from '@/components/ui/choice-group';
import ProfilePhotoFields from '@/components/ProfilePhotoFields';
import {
  CONTACT,
  DRINKING,
  EDUCATION,
  GENDERS,
  MEETING,
  PREFERENCE,
  RELIGION,
  SMOKING,
} from '@/data/options';
import type { Draft } from '@/types';
import type { QUESTIONS } from '../constants/questions';
import type { StepFields } from '../hooks/useOnboardingForm';
import BigChoice from './BigChoice';
import RoleStep from './RoleStep';
import LocationStep from './LocationStep';
import IntroStep from './IntroStep';

export default function OnboardingStep({
  id,
  form,
  draft,
  setDraft,
  selectChip,
  pickAndGo,
  selectCity,
  photoProps,
}: StepFields & { id: (typeof QUESTIONS)[number]['id'] }) {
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
        enterKeyHint="next"
        {...form.register(key, {
          // 비운 숫자 칸은 NaN 대신 '없음'으로 둔다
          setValueAs: numeric
            ? (v: string | number) =>
                v === '' || v == null ? undefined : Number(v)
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

  const chips = (
    key: Parameters<typeof selectChip>[0],
    label: string,
    options: readonly string[],
  ) => (
    <Controller
      key={key}
      name={key}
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
            selectChip(key, value);
          }}
        />
      )}
    />
  );

  const choices = (
    key: 'gender' | 'meeting' | 'contact' | 'preference',
    options: readonly string[],
  ) => (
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

  switch (id) {
    case 'role':
      return <RoleStep role={draft.role} pickAndGo={pickAndGo} />;
    case 'name':
      return textInput('name', '이름', '예: 지원', { autoFocus: true });
    case 'body':
      return (
        <div className="grid grid-cols-2 gap-3">
          {textInput('age', '나이', '19–80', {
            numeric: true,
            autoFocus: true,
          })}
          {textInput('height', '키 (cm)', '예: 172', { numeric: true })}
        </div>
      );
    case 'gender':
      return choices('gender', GENDERS);
    case 'region':
      return (
        <LocationStep
          city={draft.city}
          district={draft.district}
          onCity={selectCity}
          onDistrict={(district) => pickAndGo({ district })}
        />
      );
    case 'work':
      return (
        <>
          {textInput('job', '하는 일', '예: 백엔드 개발자', {
            autoFocus: true,
          })}
          {chips('education', '최종 학력', EDUCATION)}
        </>
      );
    case 'meeting':
      return choices('meeting', MEETING);
    case 'contact':
      return choices('contact', CONTACT);
    case 'preference':
      return choices('preference', PREFERENCE);
    case 'habits':
      return (
        <>
          {chips('smoking', '흡연', SMOKING)}
          {chips('drinking', '음주', DRINKING)}
          {chips('religion', '종교', RELIGION)}
        </>
      );
    case 'photos':
      return <ProfilePhotoFields {...photoProps} />;
    case 'intro':
      return <IntroStep form={form} draft={draft} setDraft={setDraft} />;
  }
}
