import type { AppData, DayLog } from '../types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / MS_PER_DAY);
}

export interface CycleInfo {
  startDate: string;
  endDate: string | null; // last consecutive period day
  length: number | null; // days until next cycle's start; null for the most recent if no next cycle yet
  periodLength: number; // number of consecutive logged period days
}

/** Groups logged period days into contiguous "periods", then derives cycle lengths
 * (start-date to next start-date) and period lengths (consecutive period days). */
export function buildCycleHistory(logs: Record<string, DayLog>): CycleInfo[] {
  const periodDates = Object.values(logs)
    .filter((l) => l.isPeriod)
    .map((l) => l.date)
    .sort();

  if (periodDates.length === 0) return [];

  // Group consecutive dates (allowing 1-day gaps doesn't count as same period; must be exactly consecutive)
  const groups: string[][] = [];
  let current: string[] = [periodDates[0]];

  for (let i = 1; i < periodDates.length; i++) {
    const prev = parseDate(periodDates[i - 1]);
    const curr = parseDate(periodDates[i]);
    if (daysBetween(prev, curr) <= 1) {
      current.push(periodDates[i]);
    } else {
      groups.push(current);
      current = [periodDates[i]];
    }
  }
  groups.push(current);

  const cycles: CycleInfo[] = groups.map((group, idx) => {
    const startDate = group[0];
    const endDate = group[group.length - 1];
    const nextGroup = groups[idx + 1];
    const length = nextGroup
      ? daysBetween(parseDate(startDate), parseDate(nextGroup[0]))
      : null;
    return {
      startDate,
      endDate,
      length,
      periodLength: group.length,
    };
  });

  return cycles;
}

export interface Predictions {
  hasData: boolean;
  lastPeriodStart: string | null;
  currentCycleDay: number | null;
  averageCycleLength: number;
  averagePeriodLength: number;
  nextPeriodStart: string | null;
  daysUntilNextPeriod: number | null;
  fertileWindowStart: string | null;
  fertileWindowEnd: string | null;
  ovulationDate: string | null;
  isOnPeriod: boolean;
}

export function computePredictions(data: AppData, today: Date = new Date()): Predictions {
  const cycles = buildCycleHistory(data.logs);
  const completedCycleLengths = cycles
    .map((c) => c.length)
    .filter((l): l is number => l !== null && l >= 14 && l <= 60); // sanity filter

  const periodLengths = cycles.map((c) => c.periodLength);

  const averageCycleLength = completedCycleLengths.length > 0
    ? Math.round(completedCycleLengths.reduce((a, b) => a + b, 0) / completedCycleLengths.length)
    : data.settings.averageCycleLength;

  const averagePeriodLength = periodLengths.length > 0
    ? Math.round(periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length)
    : data.settings.averagePeriodLength;

  if (cycles.length === 0) {
    return {
      hasData: false,
      lastPeriodStart: null,
      currentCycleDay: null,
      averageCycleLength,
      averagePeriodLength,
      nextPeriodStart: null,
      daysUntilNextPeriod: null,
      fertileWindowStart: null,
      fertileWindowEnd: null,
      ovulationDate: null,
      isOnPeriod: false,
    };
  }

  const lastCycle = cycles[cycles.length - 1];
  const lastPeriodStartDate = parseDate(lastCycle.startDate);
  const todayNorm = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const currentCycleDay = daysBetween(lastPeriodStartDate, todayNorm) + 1;
  const nextPeriodStartDate = addDays(lastPeriodStartDate, averageCycleLength);
  const daysUntilNextPeriod = daysBetween(todayNorm, nextPeriodStartDate);

  const ovulationDate = addDays(nextPeriodStartDate, -14);
  const fertileWindowStart = addDays(ovulationDate, -5);
  const fertileWindowEnd = addDays(ovulationDate, 1);

  const isOnPeriod = currentCycleDay >= 1 && currentCycleDay <= averagePeriodLength
    && daysBetween(todayNorm, lastPeriodStartDate) <= 0;

  return {
    hasData: true,
    lastPeriodStart: lastCycle.startDate,
    currentCycleDay,
    averageCycleLength,
    averagePeriodLength,
    nextPeriodStart: formatDate(nextPeriodStartDate),
    daysUntilNextPeriod,
    fertileWindowStart: formatDate(fertileWindowStart),
    fertileWindowEnd: formatDate(fertileWindowEnd),
    ovulationDate: formatDate(ovulationDate),
    isOnPeriod,
  };
}
