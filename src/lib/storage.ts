import type { AppData } from '../types';
import { DEFAULT_SETTINGS } from '../types';

const STORAGE_KEY = 'period-tracker-data-v1';

export function loadData(): AppData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { logs: {}, settings: { ...DEFAULT_SETTINGS } };
  }
  try {
    const parsed = JSON.parse(raw) as AppData;
    return {
      logs: parsed.logs ?? {},
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
    };
  } catch {
    return { logs: {}, settings: { ...DEFAULT_SETTINGS } };
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
