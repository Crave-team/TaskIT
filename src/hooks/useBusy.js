import { useCallback, useRef, useState } from 'react';

/**
 * Guards a form action against double submission. Now that saving goes over the network, a dialog stays
 * open for a moment after the first click, and a second click would submit again (two tasks, two teams...).
 *
 *   const [guard, busy] = useBusy();
 *   const submit = () => guard(async () => { ... });      // a second call while the first runs is ignored
 *   <Button disabled={busy}>Save</Button>
 *
 * A ref (not state) does the blocking, because state updates are asynchronous and two clicks can land
 * before React re-renders.
 */
export function useBusy() {
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const guard = useCallback(async (fn) => {
    if (inFlight.current) return undefined;
    inFlight.current = true;
    setBusy(true);
    try {
      return await fn();
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, []);
  return [guard, busy];
}
