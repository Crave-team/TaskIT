import { useEffect, useState } from 'react';
import { useApi } from '../context/ApiContext';

const UNKNOWN = { required: false, available: false };

/** Asks the server whether sign-in codes are emailed (`available`) and whether everyone must use them (`required`). */
export function useEmailCodeConfig() {
  const { api } = useApi();
  const [config, setConfig] = useState(UNKNOWN);

  useEffect(() => {
    let cancelled = false;
    api.auth.getEmailCodeConfig()
      .then((answer) => { if (!cancelled) setConfig(answer); })
      .catch(() => { /* server unreachable: keep the safe default */ });
    return () => { cancelled = true; };
  }, [api]);

  return config;
}
