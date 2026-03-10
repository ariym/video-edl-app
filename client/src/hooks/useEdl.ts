import { useState, useCallback } from 'react';
import { EdlData, EdlSegment } from '../types';

export function useEdl() {
  const [edlData, setEdlData] = useState<EdlData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEdl = useCallback(async (edlPath: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/edl?path=${encodeURIComponent(edlPath)}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to load EDL');
      }
      const data = await res.json();
      setEdlData({
        segments: data.segments as EdlSegment[],
        edlPath: data.edlPath,
      });
      return data.segments as EdlSegment[];
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearEdl = useCallback(() => {
    setEdlData(null);
    setError(null);
  }, []);

  return { edlData, loading, error, loadEdl, clearEdl };
}
