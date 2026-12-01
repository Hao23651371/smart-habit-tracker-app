import { useEffect, useState, useCallback } from 'react';
import { storage } from '../utils/storage';
import { formatDate } from '../utils/date';

const STORAGE_KEY = 'habit_counters_v1';

export function useHabitCounters() {
  const [counters, setCounters] = useState<Record<string, number>>({});

  useEffect(() => {
    storage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      try {
        setCounters(JSON.parse(raw));
      } catch {
        // ignore
      }
    });
  }, []);

  const getCount = useCallback(
    (habitId: string, dateStr: string = formatDate()): number => {
      return counters[`${dateStr}_${habitId}`] ?? 0;
    },
    [counters]
  );

  const setCount = useCallback(
    async (habitId: string, value: number, dateStr: string = formatDate()) => {
      const next = {
        ...counters,
        [`${dateStr}_${habitId}`]: Math.max(0, value),
      };
      setCounters(next);
      await storage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next[`${dateStr}_${habitId}`];
    },
    [counters]
  );

  return {
    getCount,
    setCount,
  };
}
