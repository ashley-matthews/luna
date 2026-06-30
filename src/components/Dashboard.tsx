import type { Predictions } from '../lib/predictions';

interface Props {
  predictions: Predictions;
  todayStr: string;
}

function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Dashboard({ predictions, todayStr }: Props) {
  const today = new Date(todayStr + 'T00:00:00');
  const displayDate = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  if (!predictions.hasData) {
    return (
      <div className="dashboard">
        <div className="dashboard-header">
          <h2 className="dashboard-date">{displayDate}</h2>
        </div>
        <div className="empty-state">
          <div className="empty-moon">🌑</div>
          <h3>Welcome to Luna</h3>
          <p>Log your first period day on the Calendar tab to get started. Your predictions will appear here once you have some data.</p>
        </div>
      </div>
    );
  }

  const {
    currentCycleDay,
    averageCycleLength,
    averagePeriodLength,
    nextPeriodStart,
    daysUntilNextPeriod,
    fertileWindowStart,
    fertileWindowEnd,
    ovulationDate,
    isOnPeriod,
  } = predictions;

  const cyclePercent = Math.min(100, Math.round(((currentCycleDay ?? 1) / averageCycleLength) * 100));

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2 className="dashboard-date">{displayDate}</h2>
        {isOnPeriod && <span className="badge badge-period">Period</span>}
      </div>

      <div className="cycle-ring-wrap">
        <svg viewBox="0 0 120 120" className="cycle-ring">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#e8e8ed" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="50"
            fill="none"
            stroke="#b084cc"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(cyclePercent / 100) * 314} 314`}
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="cycle-ring-label">
          <span className="cycle-day-num">{currentCycleDay}</span>
          <span className="cycle-day-sub">of {averageCycleLength}</span>
        </div>
      </div>
      <p className="cycle-ring-caption">Cycle day</p>

      <div className="cards-grid">
        <div className="card">
          <div className="card-label">Next period</div>
          <div className="card-value">
            {nextPeriodStart ? formatDateDisplay(nextPeriodStart) : '—'}
          </div>
          <div className="card-sub">
            {daysUntilNextPeriod !== null
              ? daysUntilNextPeriod === 0
                ? 'today'
                : daysUntilNextPeriod < 0
                ? `${Math.abs(daysUntilNextPeriod)}d overdue`
                : `in ${daysUntilNextPeriod} day${daysUntilNextPeriod === 1 ? '' : 's'}`
              : '—'}
          </div>
        </div>

        <div className="card">
          <div className="card-label">Fertile window</div>
          <div className="card-value card-value-sm">
            {fertileWindowStart && fertileWindowEnd
              ? `${formatDateDisplay(fertileWindowStart)} – ${formatDateDisplay(fertileWindowEnd)}`
              : '—'}
          </div>
          <div className="card-sub">
            {ovulationDate ? `Ovulation est. ${formatDateDisplay(ovulationDate)}` : ''}
          </div>
        </div>

        <div className="card">
          <div className="card-label">Avg cycle</div>
          <div className="card-value">{averageCycleLength}<span className="card-unit"> days</span></div>
        </div>

        <div className="card">
          <div className="card-label">Avg period</div>
          <div className="card-value">{averagePeriodLength}<span className="card-unit"> days</span></div>
        </div>
      </div>
    </div>
  );
}
