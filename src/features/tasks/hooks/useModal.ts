import { useCallback, useSyncExternalStore } from "react";

/**
 * Edit-task dialog visibility.
 *
 * Kept in memory on purpose: dialog state is ephemeral and must never be restored from
 * storage (a persisted `true` would pop the dialog open on reload or when returning to Tasks).
 */
let modalOpenState = false;
const listeners = new Set<() => void>();

const setModalOpen = (next: boolean) => {
  if (modalOpenState === next) return;
  modalOpenState = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => modalOpenState;

/**
 * @returns `modalOpen` plus `open`/`close` helpers for the edit-task dialog.
 */
export const useModal = () => {
  const modalOpen = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const open = useCallback(() => setModalOpen(true), []);
  const close = useCallback(() => setModalOpen(false), []);
  return { modalOpen, open, close };
};
