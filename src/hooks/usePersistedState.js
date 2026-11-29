import { useEffect, useState } from 'react';
import { readRestored, saveState } from '../utils/uiState';

/**
 * `useState` that survives a page refresh. `key` must be unique and stable (e.g. `workspace.taskModal`); include any id
 * the state belongs to (`team.${id}.draft`). Values must be JSON-friendly. Do not use it for secrets.
 *
 * Returns `[value, setValue, restored]`, where `restored` is true when the first value came back from before a refresh:
 * effects that normally reset the state when a dialog opens should leave it alone in that case.
 */
export function usePersistedState(key, initial) {
  const [saved] = useState(() => readRestored(key));
  const [value, setValue] = useState(() => {
    if (saved.found) return saved.value;
    return typeof initial === 'function' ? initial() : initial;
  });

  useEffect(() => {
    saveState(key, value);
  }, [key, value]);

  return [value, setValue, saved.found];
}
