export type FlowLevel = 'spotting' | 'light' | 'medium' | 'heavy';

export type MoodTag =
  | 'happy'
  | 'calm'
  | 'sensitive'
  | 'irritable'
  | 'sad'
  | 'anxious'
  | 'energetic'
  | 'tired';

export type SymptomTag =
  | 'cramps'
  | 'headache'
  | 'bloating'
  | 'backache'
  | 'breast_tenderness'
  | 'acne'
  | 'nausea'
  | 'fatigue'
  | 'cravings'
  | 'insomnia';

export interface DayLog {
  date: string; // YYYY-MM-DD
  isPeriod: boolean;
  flow?: FlowLevel;
  moods: MoodTag[];
  symptoms: SymptomTag[];
  notes?: string;
}

export interface AppData {
  logs: Record<string, DayLog>; // keyed by date
  settings: {
    averageCycleLength: number; // fallback before enough history
    averagePeriodLength: number;
  };
}

export const DEFAULT_SETTINGS = {
  averageCycleLength: 28,
  averagePeriodLength: 5,
};
