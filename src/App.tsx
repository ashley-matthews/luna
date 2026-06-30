import { useState, useCallback, useMemo } from 'react';
import type { AppData, DayLog } from './types';
import { loadData, saveData } from './lib/storage';
import { computePredictions, formatDate } from './lib/predictions';
import Dashboard from './components/Dashboard';
import Calendar from './components/Calendar';
import DayLogEditor from './components/DayLogEditor';
import Stats from './components/Stats';
import './App.css';

type Tab = 'dashboard' | 'calendar' | 'stats';

const TAB_ITEMS: { id: Tab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Home', icon: '◎' },
  { id: 'calendar', label: 'Calendar', icon: '▦' },
  { id: 'stats', label: 'History', icon: '≡' },
];

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [editingDate, setEditingDate] = useState<string | null>(null);

  const today = useMemo(() => new Date(), []);
  const todayStr = formatDate(today);

  const predictions = useMemo(() => computePredictions(data, today), [data, today]);

  const handleDayClick = useCallback((date: string) => {
    setEditingDate(date);
  }, []);

  const handleSaveLog = useCallback((log: DayLog) => {
    setData(prev => {
      const updated = { ...prev.logs, [log.date]: log };
      if (!log.isPeriod && log.moods.length === 0 && log.symptoms.length === 0 && !log.notes) {
        delete updated[log.date];
      }
      const next: AppData = { ...prev, logs: updated };
      saveData(next);
      return next;
    });
    setEditingDate(null);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-logo">🌙</span>
        <span className="app-name">Luna</span>
      </header>

      <main className="app-main">
        {activeTab === 'dashboard' && (
          <Dashboard predictions={predictions} todayStr={todayStr} />
        )}
        {activeTab === 'calendar' && (
          <Calendar data={data} predictions={predictions} onDayClick={handleDayClick} />
        )}
        {activeTab === 'stats' && (
          <Stats data={data} predictions={predictions} />
        )}
      </main>

      <nav className="tab-bar">
        {TAB_ITEMS.map(({ id, label, icon }) => (
          <button
            key={id}
            className={`tab-btn ${activeTab === id ? 'tab-btn--active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <span className="tab-icon">{icon}</span>
            <span className="tab-label">{label}</span>
          </button>
        ))}
      </nav>

      {editingDate && (
        <DayLogEditor
          date={editingDate}
          data={data}
          onSave={handleSaveLog}
          onClose={() => setEditingDate(null)}
        />
      )}
    </div>
  );
}
