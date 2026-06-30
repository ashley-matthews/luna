import type { AppData } from '../types';
import type { Predictions } from '../lib/predictions';
import { buildCycleHistory } from '../lib/predictions';

interface Props {
  data: AppData;
  predictions: Predictions;
}

function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function Stats({ data, predictions }: Props) {
  const cycles = buildCycleHistory(data.logs);

  if (cycles.length === 0) {
    return (
      <div className="stats">
        <h2 className="stats-title">Cycle History</h2>
        <div className="empty-state">
          <div className="empty-moon">📊</div>
          <h3>No history yet</h3>
          <p>Your cycle stats will appear here after you start logging period days.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="stats">
      <h2 className="stats-title">Cycle History</h2>

      <div className="stats-summary-row">
        <div className="stats-summary-card">
          <div className="stats-summary-value">{predictions.averageCycleLength}</div>
          <div className="stats-summary-label">Avg cycle length</div>
        </div>
        <div className="stats-summary-card">
          <div className="stats-summary-value">{predictions.averagePeriodLength}</div>
          <div className="stats-summary-label">Avg period length</div>
        </div>
        <div className="stats-summary-card">
          <div className="stats-summary-value">{cycles.length}</div>
          <div className="stats-summary-label">Cycles logged</div>
        </div>
      </div>

      <div className="cycle-table">
        <div className="cycle-table-header">
          <span>Start</span>
          <span>Period</span>
          <span>Cycle</span>
        </div>
        {[...cycles].reverse().map((cycle, idx) => (
          <div key={idx} className="cycle-table-row">
            <span className="cycle-start-date">{formatDisplayDate(cycle.startDate)}</span>
            <span className="cycle-stat">{cycle.periodLength}d</span>
            <span className="cycle-stat">
              {cycle.length !== null ? `${cycle.length}d` : <span className="cycle-stat--current">current</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
