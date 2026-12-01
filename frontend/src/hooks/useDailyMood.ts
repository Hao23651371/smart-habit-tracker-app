import { useEffect, useState, useCallback } from 'react';
import { storage } from '../utils/storage';
import { formatDate } from '../utils/date';

export type MoodType = 'great' | 'normal' | 'tired';

export interface DailyMoodEntry {
  mood: MoodType;
  note: string;
  updatedAt: string;
}

export const MOOD_OPTIONS: Array<{
  id: MoodType;
  emoji: string;
  label: string;
  color: string;
  bg: string;
}> = [
  { id: 'great', emoji: '😄', label: 'Tuyệt vời', color: '#16A34A', bg: '#DCFCE7' },
  { id: 'normal', emoji: '😐', label: 'Bình thường', color: '#D97706', bg: '#FEF3C7' },
  { id: 'tired', emoji: '😴', label: 'Hơi mệt', color: '#6366F1', bg: '#E0E7FF' },
];

const STORAGE_KEY = 'daily_moods_v1';

export function useDailyMood() {
  const [moodMap, setMoodMap] = useState<Record<string, DailyMoodEntry>>({});
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    storage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setMoodMap(JSON.parse(raw));
        } catch {
          // ignore
        }
      }
      setIsLoaded(true);
    });
  }, []);

  const getMoodForDate = useCallback(
    (dateStr: string = formatDate()): DailyMoodEntry | undefined => {
      return moodMap[dateStr];
    },
    [moodMap]
  );

  const saveMoodForDate = useCallback(
    async (dateStr: string, mood: MoodType, note: string) => {
      const nextMap = {
        ...moodMap,
        [dateStr]: {
          mood,
          note: note.trim(),
          updatedAt: new Date().toISOString(),
        },
      };
      setMoodMap(nextMap);
      await storage.setItem(STORAGE_KEY, JSON.stringify(nextMap));
    },
    [moodMap]
  );

  return {
    moodMap,
    isLoaded,
    getMoodForDate,
    saveMoodForDate,
  };
}
