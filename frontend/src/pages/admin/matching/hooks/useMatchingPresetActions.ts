import { useCreateMatchingPreset } from './useCreateMatchingPreset';
import { useEditMatchingPreset } from './useEditMatchingPreset';
import { useDeleteMatchingPreset } from './useDeleteMatchingPreset';
import { useActivateMatchingPreset } from './useActivateMatchingPreset';
import { useRef, useState } from 'react';
import { isMatchingPresetDraftValid } from '../../matchingPresets';
import type { MatchingPreset, MatchingPresetDraft } from '../../types';
import type useMatchingSettings from './useMatchingSettings';

export type Confirmation = {
  action: 'apply' | 'delete';
  preset: MatchingPreset;
};

export const useMatchingPresetActions = ({
  data,
  setNotice,
}: ReturnType<typeof useMatchingSettings>) => {
  const create = useCreateMatchingPreset();
  const edit = useEditMatchingPreset();
  const remove = useDeleteMatchingPreset();
  const activate = useActivateMatchingPreset();

  const isPending =
    create.isPending ||
    edit.isPending ||
    remove.isPending ||
    activate.isPending;
  const inFlight = useRef(false);
  const [workspaceError, setWorkspaceError] = useState('');
  const [dialogError, setDialogError] = useState('');
  const save = async (
    input: MatchingPresetDraft,
    editingPreset?: MatchingPreset,
  ) => {
    if (!isMatchingPresetDraftValid(input) || inFlight.current) return;
    inFlight.current = true;
    setWorkspaceError('');
    setNotice('');
    try {
      const saved = editingPreset
        ? await edit.mutateAsync({ id: editingPreset.id, draft: input })
        : await create.mutateAsync(input);
      setNotice(
        editingPreset && editingPreset.id === data?.activeId
          ? `${saved.name} v${saved.version}으로 수정했어요. 이후 생성되는 추천부터 적용합니다.`
          : `${saved.name} v${saved.version}을 저장했어요. 적용 버튼을 누르면 새 추천부터 사용합니다.`,
      );
      return saved;
    } catch (error) {
      setWorkspaceError(
        error instanceof Error ? error.message : '프리셋을 저장하지 못했어요.',
      );
    } finally {
      inFlight.current = false;
    }
  };
  const confirm = async ({ action, preset }: Confirmation) => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setDialogError('');
    setNotice('');
    try {
      if (action === 'delete') {
        await remove.mutateAsync(preset.id);
        setNotice(
          `${preset.name} v${preset.version}을 삭제했어요. 과거 성과 기록은 유지됩니다.`,
        );
      } else {
        await activate.mutateAsync(preset.id);
        setNotice(
          `${preset.name} v${preset.version}을 적용했어요. 이미 배정된 오늘의 추천은 유지됩니다.`,
        );
      }
      return true;
    } catch (error) {
      setDialogError(
        error instanceof Error
          ? error.message
          : `프리셋을 ${action === 'delete' ? '삭제' : '적용'}하지 못했어요.`,
      );
      return false;
    } finally {
      inFlight.current = false;
    }
  };
  return {
    save,
    confirm,
    isPending,
    workspaceError,
    dialogError,
    clearWorkspaceError: () => setWorkspaceError(''),
    clearDialogError: () => setDialogError(''),
  };
};
