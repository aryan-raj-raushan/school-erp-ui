'use client';

import { useEffect, useState } from 'react';

const DELAY_MS = 350;

interface PreviewResult<T> {
  /** The request this answers, so a result for earlier input is never shown. */
  request: string;
  preview: T | null;
  error: string | null;
}

/** Asks the server for a price shortly after the user stops typing. `load` must keep its identity. */
export function useLivePreview<P, T>(payload: P | null, load: (payload: P) => Promise<T>) {
  const [result, setResult] = useState<PreviewResult<T> | null>(null);
  const request = payload === null ? null : JSON.stringify(payload);

  useEffect(() => {
    if (!request) return;
    const timer = setTimeout(async () => {
      try {
        setResult({ request, preview: await load(JSON.parse(request)), error: null });
      } catch (err: unknown) {
        const error = err instanceof Error ? err.message : 'Failed to calculate the price';
        setResult({ request, preview: null, error });
      }
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [request, load]);

  const current = request && result?.request === request ? result : null;
  return { preview: current?.preview ?? null, error: current?.error ?? null };
}
