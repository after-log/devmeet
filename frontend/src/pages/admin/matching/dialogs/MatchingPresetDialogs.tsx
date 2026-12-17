import type useMatchingSettings from '../hooks/useMatchingSettings';
import type useMatchingPresetDialogs from '../hooks/useMatchingPresetDialogs';
import AdminFormDialog from '../../components/AdminFormDialog';
import MatchingPresetDialog from '../components/MatchingPresetDialog';
import MatchingPresetPicker from '../components/MatchingPresetPicker';
import MatchingPresetForm from '../components/MatchingPresetForm';

export default function MatchingPresetDialogs({
  settings,
  state,
}: {
  settings: ReturnType<typeof useMatchingSettings>;
  state: ReturnType<typeof useMatchingPresetDialogs>;
}) {
  return (
    <>
      {state.workspace && (
        <AdminFormDialog
          title={
            state.workspace === 'select'
              ? '프리셋 선택'
              : state.editingPreset
                ? '프리셋 수정'
                : state.draft.baseId
                  ? '새 버전 만들기'
                  : '프리셋 만들기'
          }
          description={
            state.workspace === 'select'
              ? '추천에 적용할 프리셋을 선택하세요.'
              : state.editingPreset?.legacyScoring
                ? '수정한 프리셋은 합계 100%의 가중치로 점수를 계산합니다.'
                : state.editingPreset
                  ? '이미 배정된 추천과 이전 버전의 성과 기록은 유지됩니다.'
                  : '가중치 합계를 100%로 맞춰 저장하세요. 저장 후 적용할 프리셋을 선택할 수 있습니다.'
          }
          busy={state.isPending || !!state.confirmation}
          heading={state.workspaceTitle}
          close={state.closeWorkspace}
          restoreFocus={state.restoreWorkspaceFocus}
        >
          {state.workspace === 'edit' ? (
            <MatchingPresetForm
              draft={state.draft}
              editing={!!state.editingPreset}
              isPending={state.isPending}
              ready={!!settings.data}
              error={state.workspaceError}
              backLabel={state.editorFromPicker ? '선택 화면으로' : '취소'}
              onCancel={state.cancelEditor}
              onSave={state.save}
            />
          ) : (
            <MatchingPresetPicker
              presets={settings.visiblePresets}
              activeId={settings.data?.activeId ?? ''}
              selectedId={state.selectedPresetId}
              disabled={state.isPending || !!state.confirmation}
              loading={settings.loading}
              notice={settings.notice}
              error={settings.error}
              retry={settings.refresh}
              select={state.setSelectedPresetId}
              create={() => state.startDraft()}
              edit={state.startDraft}
              remove={(preset, trigger) =>
                state.openConfirmation('delete', preset, trigger)
              }
              apply={(preset, trigger) =>
                state.openConfirmation('apply', preset, trigger)
              }
              close={state.closeWorkspace}
            />
          )}
        </AdminFormDialog>
      )}
      {state.confirmation && (
        <MatchingPresetDialog
          action={state.confirmation.action}
          preset={state.confirmation.preset}
          isPending={state.isPending}
          error={state.dialogError}
          close={state.closeConfirmation}
          confirm={() => void state.confirm()}
          restoreFocus={state.restoreConfirmationFocus}
        />
      )}
    </>
  );
}
