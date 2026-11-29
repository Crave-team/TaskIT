import { useEffect, useState } from 'react';
import { needsAuth, resolveFileUrl } from '../api/protectedUrl.js';

/**
 * The `src` to use for a stored file's URL. API URLs need the session header, so they load asynchronously and this
 * returns `null` until the file has arrived (or if it cannot be loaded); other URLs are returned as they are.
 */
export function useFileUrl(url) {
  const direct = !url || !needsAuth(url);
  const [loaded, setLoaded] = useState({ url: null, src: null });

  useEffect(() => {
    if (direct) return undefined;
    let cancelled = false;
    resolveFileUrl(url)
      .then((src) => { if (!cancelled) setLoaded({ url, src }); })
      .catch(() => { if (!cancelled) setLoaded({ url, src: null }); });
    return () => { cancelled = true; };
  }, [url, direct]);

  if (direct) return url || null;
  return loaded.url === url ? loaded.src : null;
}
