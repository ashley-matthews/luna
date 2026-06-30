import { useState } from 'react';
import type { AppData, DayLog } from '../types';
import type { Predictions } from '../lib/predictions';
import { formatDate, parseDate, addDays } from '../lib/predictions';

interface Props {
  data: AppData;
  predictions: Predictions;
  onDayClick: (date: string) => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function buildPredictedDates(predictions: Predictions): { period: Set<string>; fertile: Set<string> } {
  const period = new Set<string>();
  const fertile = new Set<string>();

  if (!predictions.nextPeriodStart) return { period, fertile };

  const periodStart = parseDate(predictions.nextPeriodStart);
  for (let i = 0; i < predictions.averagePeriodLength; i++) {
    period.add(formatDate(addDays(periodStart, i)));
  }

  if (predictions.fertileWindowStart && predictions.fertileWindowEnd) {
    const fStart = parseDate(predictions.fertileWindowStart);
    const fEnd = parseDate(predictions.fertileWindowEnd);
    let cur = fStart;
    while (cur <= fEnd) {
      fertile.add(formatDate(cur));
      cur = addDays(cur, 1);
    }
  }

  return { period, fertile };
}

export default function Calendar({ data, predictions, onDayClick }: Props) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const todayStr = formatDate(now);
  const { period: predictedPeriod, fertile: predictedFertile } = buildPredictedDates(predictions);

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (null | number)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function dateStr(day: number): string {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function dayClass(day: number | null): string {
    if (!day) return 'cal-cell cal-cell--empty';
    const ds = dateStr(day);
    const log: DayLog | undefined = data.logs[ds];
    const classes = ['cal-cell'];

    if (ds === todayStr) classes.push('cal-cell--today');
    if (log?.isPeriod) classes.push('cal-cell--period');
    else if (predictedPeriod.has(ds)) classes.push('cal-cell--predicted-period');

    if (!log?.isPeriod && predictedFertile.has(ds)) classes.push('cal-cell--fertile');

    return classes.join(' ');
  }

  return (
    <div className="calendar">
      <div className="cal-nav">
        <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
        <span className="cal-month-label">{MONTHS[month]} {year}</span>
        <button className="cal-nav-btn" onClick={nextMonth}>›</button>
      </div>

      <div className="cal-grid">
        {DAYS.map(d => (
          <div key={d} className="cal-day-header">{d}</div>
        ))}
        {cells.map((day, idx) => (
          <div
            key={idx}
            className={dayClass(day)}
            onClick={() => day && onDayClick(dateStr(day))}
          >
            {day && (
              <>
                <span className="cal-day-num">{day}</span>
                {data.logs[dateStr(day)]?.symptoms?.length > 0 && (
                  <span className="cal-dot cal-dot--symptom" />
                )}
                {data.logs[dateStr(day)]?.moods?.length > 0 && (
                  <span className="cal-dot cal-dot--mood" />
                )}
              </>
            )}
          </div>
        ))}
      </div>

      <div className="cal-legend">
        <span className="legend-item"><span className="legend-swatch legend-swatch--period" />Period</span>
        <span className="legend-item"><span className="legend-swatch legend-swatch--predicted" />Predicted</span>
        <span className="legend-item"><span className="legend-swatch legend-swatch--fertile" />Fertile</span>
        <span className="legend-item"><span className="legend-swatch legend-swatch--today" />Today</span>
      </div>
    </div>
  );
}
