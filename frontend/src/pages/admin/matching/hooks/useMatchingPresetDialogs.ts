import { useCreateMatchingPreset } from './useCreateMatchingPreset';
import { useEditMatchingPreset } from './useEditMatchingPreset';
import { useDeleteMatchingPreset } from './useDeleteMatchingPreset';
import { useActivateMatchingPreset } from './useActivateMatchingPreset';
import { useRef, useState } from 'react';
import {
  createMatchingPresetDraft,
  isMatchingPresetDraftValid,
} from '../../matchingPresets';
import type { MatchingPreset, MatchingPresetDraft } from '../../types';
import type useMatchingSettings from './useMatchingSettings';

type Confirmation = { action: 'apply' | 'delete'; preset: MatchingPreset };
const useMatchingPresetDialogs = ({
  data,
  setNotice,
}: ReturnType<typeof useMatchingSettings>) => {
  const create = useCreateMatchingPreset();
  const edit = useEditMatchingPreset();
  const remove = useDeleteMatchingPreset();
  const activate = useActivateMatchingPreset();

  const [draft, setDraft] = useState<MatchingPresetDraft>(
    createMatchingPresetDraft,
  );
  const [editingPreset, setEditingPreset] = useState<MatchingPreset>();
  const isPending =
    create.isPending ||
    edit.isPending ||
    remove.isPending ||
    activate.isPending;
  const [workspace, setWorkspace] = useState<'edit' | 'select' | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [workspaceError, setWorkspaceError] = useState('');
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [dialogError, setDialogError] = useState('');
  const libraryTitle = useRef<HTMLHeadingElement>(null);
  const workspaceTitle = useRef<HTMLHeadingElement>(null);
  const workspaceTrigger = useRef<HTMLElement | null>(null);
  const dialogTrigger = useRef<HTMLElement | null>(null);
  const editorFromPicker = useRef(false);
  const inFlight = useRef(false);

  const startDraft = (
    preset?: MatchingPreset,
    mode: 'copy' | 'version' | 'edit' = 'copy',
    trigger?: HTMLElement,
  ) => {
    if (trigger && !workspace) workspaceTrigger.current = trigger;
    editorFromPicker.current = workspace === 'select';
    setWorkspaceError('');
    setDraft(createMatchingPresetDraft(preset, mode));
    setEditingPreset(mode === 'edit' ? preset : undefined);
    setNotice('');
    setWorkspace('edit');
  };
  const openPicker = (trigger: HTMLElement) => {
    workspaceTrigger.current = trigger;
    setSelectedPresetId(data?.activeId ?? '');
    setWorkspaceError('');
    setNotice('');
    setWorkspace('select');
  };
  const save = async (input: MatchingPresetDraft) => {
    if (!isMatchingPresetDraftValid(input) || inFlight.current) return;
    inFlight.current = true;
    setWorkspaceError('');
    setNotice('');
    try {
      const saved = editingPreset
        ? await edit.mutateAsync({ id: editingPreset.id, draft: input })
        : await create.mutateAsync(input);
      setDraft(createMatchingPresetDraft());
      setSelectedPresetId(saved.id);
      setWorkspace('select');
      setNotice(
        editingPreset && editingPreset.id === data?.activeId
          ? `${saved.name} v${saved.version}으로 수정했어요. 이후 생성되는 추천부터 적용합니다.`
          : `${saved.name} v${saved.version}을 저장했어요. 적용 버튼을 누르면 새 추천부터 사용합니다.`,
      );
    } catch (error) {
      setWorkspaceError(
        error instanceof Error ? error.message : '프리셋을 저장하지 못했어요.',
      );
    } finally {
      inFlight.current = false;
    }
  };
  const openConfirmation = (
    action: Confirmation['action'],
    preset: MatchingPreset,
    trigger: HTMLElement,
  ) => {
    dialogTrigger.current = trigger;
    setDialogError('');
    setConfirmation({ action, preset });
  };
  const confirm = async () => {
    if (!confirmation || inFlight.current) return;
    const { action, preset } = confirmation;
    inFlight.current = true;
    setDialogError('');
    setNotice('');
    try {
      if (action === 'delete') {
        await remove.mutateAsync(preset.id);
        if (draft.baseId === preset.id) setDraft(createMatchingPresetDraft());
        if (selectedPresetId === preset.id)
          setSelectedPresetId(data?.activeId ?? '');
        setNotice(
          `${preset.name} v${preset.version}을 삭제했어요. 과거 성과 기록은 유지됩니다.`,
        );
      } else {
        await activate.mutateAsync(preset.id);
        setWorkspace(null);
        setNotice(
          `${preset.name} v${preset.version}을 적용했어요. 이미 배정된 오늘의 추천은 유지됩니다.`,
        );
      }
      setConfirmation(null);
    } catch (error) {
      setDialogError(
        error instanceof Error
          ? error.message
          : `프리셋을 ${action === 'delete' ? '삭제' : '적용'}하지 못했어요.`,
      );
    } finally {
      inFlight.current = false;
    }
  };
  const restoreWorkspaceFocus = () => {
    const trigger = workspaceTrigger.current;
    if (trigger?.isConnected && !trigger.matches(':disabled')) trigger.focus();
    else libraryTitle.current?.focus();
  };
  const restoreConfirmationFocus = () => {
    const trigger = dialogTrigger.current;
    if (trigger?.isConnected && !trigger.matches(':disabled')) trigger.focus();
    else if (workspaceTitle.current?.isConnected)
      workspaceTitle.current.focus();
    else restoreWorkspaceFocus();
  };
  const closeWorkspace = () => {
    if (!inFlight.current && !confirmation) setWorkspace(null);
  };
  const closeConfirmation = () => {
    if (!inFlight.current) setConfirmation(null);
  };
  const cancelEditor = () => {
    if (!inFlight.current)
      setWorkspace(editorFromPicker.current ? 'select' : null);
  };
  return {
    draft,
    editingPreset,
    isPending,
    workspace,
    selectedPresetId,
    setSelectedPresetId,
    workspaceError,
    confirmation,
    dialogError,
    libraryTitle,
    workspaceTitle,
    editorFromPicker: editorFromPicker.current,
    startDraft,
    openPicker,
    save,
    openConfirmation,
    confirm,
    restoreWorkspaceFocus,
    restoreConfirmationFocus,
    closeWorkspace,
    closeConfirmation,
    cancelEditor,
  };
};

export default useMatchingPresetDialogs;
