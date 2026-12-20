import { useRef } from 'react';

export const useMatchingPresetFocus = () => {
  const libraryTitle = useRef<HTMLHeadingElement>(null);
  const workspaceTitle = useRef<HTMLHeadingElement>(null);
  const workspaceTrigger = useRef<HTMLElement | null>(null);
  const dialogTrigger = useRef<HTMLElement | null>(null);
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
  return {
    libraryTitle,
    workspaceTitle,
    workspaceTrigger,
    dialogTrigger,
    restoreWorkspaceFocus,
    restoreConfirmationFocus,
  };
};
