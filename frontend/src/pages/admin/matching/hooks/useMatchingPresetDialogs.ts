import { useRef, useState } from 'react';
import { createMatchingPresetDraft } from '../../matchingPresets';
import type { MatchingPreset, MatchingPresetDraft } from '../../types';
import type useMatchingSettings from './useMatchingSettings';
import {
  useMatchingPresetActions,
  type Confirmation,
} from './useMatchingPresetActions';
import { useMatchingPresetFocus } from './useMatchingPresetFocus';

const useMatchingPresetDialogs = (
  settings: ReturnType<typeof useMatchingSettings>,
) => {
  const { data, setNotice } = settings;
  const actions = useMatchingPresetActions(settings);
  const focus = useMatchingPresetFocus();
  const [draft, setDraft] = useState<MatchingPresetDraft>(
    createMatchingPresetDraft,
  );
  const [editingPreset, setEditingPreset] = useState<MatchingPreset>();
  const [workspace, setWorkspace] = useState<'edit' | 'select' | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const editorFromPicker = useRef(false);
  const startDraft = (
    preset?: MatchingPreset,
    mode: 'copy' | 'version' | 'edit' = 'copy',
    trigger?: HTMLElement,
  ) => {
    if (trigger && !workspace) focus.workspaceTrigger.current = trigger;
    editorFromPicker.current = workspace === 'select';
    actions.clearWorkspaceError();
    setDraft(createMatchingPresetDraft(preset, mode));
    setEditingPreset(mode === 'edit' ? preset : undefined);
    setNotice('');
    setWorkspace('edit');
  };
  const openPicker = (trigger: HTMLElement) => {
    focus.workspaceTrigger.current = trigger;
    setSelectedPresetId(data?.activeId ?? '');
    actions.clearWorkspaceError();
    setNotice('');
    setWorkspace('select');
  };
  const save = async (input: MatchingPresetDraft) => {
    const saved = await actions.save(input, editingPreset);
    if (!saved) return;
    setDraft(createMatchingPresetDraft());
    setSelectedPresetId(saved.id);
    setWorkspace('select');
  };
  const openConfirmation = (
    action: Confirmation['action'],
    preset: MatchingPreset,
    trigger: HTMLElement,
  ) => {
    focus.dialogTrigger.current = trigger;
    actions.clearDialogError();
    setConfirmation({ action, preset });
  };
  const confirm = async () => {
    if (!confirmation || !(await actions.confirm(confirmation))) return;
    const { action, preset } = confirmation;
    if (action === 'delete') {
      if (draft.baseId === preset.id) setDraft(createMatchingPresetDraft());
      if (selectedPresetId === preset.id)
        setSelectedPresetId(data?.activeId ?? '');
    } else setWorkspace(null);
    setConfirmation(null);
  };
  const closeWorkspace = () => {
    if (!actions.isPending && !confirmation) setWorkspace(null);
  };
  const closeConfirmation = () => {
    if (!actions.isPending) setConfirmation(null);
  };
  const cancelEditor = () => {
    if (!actions.isPending)
      setWorkspace(editorFromPicker.current ? 'select' : null);
  };
  return {
    draft,
    editingPreset,
    isPending: actions.isPending,
    workspace,
    selectedPresetId,
    setSelectedPresetId,
    workspaceError: actions.workspaceError,
    confirmation,
    dialogError: actions.dialogError,
    libraryTitle: focus.libraryTitle,
    workspaceTitle: focus.workspaceTitle,
    editorFromPicker: editorFromPicker.current,
    startDraft,
    openPicker,
    save,
    openConfirmation,
    confirm,
    restoreWorkspaceFocus: focus.restoreWorkspaceFocus,
    restoreConfirmationFocus: focus.restoreConfirmationFocus,
    closeWorkspace,
    closeConfirmation,
    cancelEditor,
  };
};

export default useMatchingPresetDialogs;
