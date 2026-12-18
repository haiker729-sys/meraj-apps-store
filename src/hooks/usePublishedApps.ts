import { useCallback, useEffect, useState } from 'react';
import { isFirebaseConfigured } from '../config/firebase';
import { fetchPublishedApps } from '../services/appsService';
import type { AppRecord } from '../types/app';

export function usePublishedApps() {
  const [apps, setApps] = useState<AppRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setApps([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await fetchPublishedApps();
      setApps(list);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load applications from Firebase.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { apps, loading, error, reload: load };
}
