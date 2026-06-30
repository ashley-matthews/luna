import { useState, useEffect } from 'react';
import type { AppData, DayLog, FlowLevel, MoodTag, SymptomTag } from '../types';

interface Props {
  date: string;
  data: AppData;
  onSave: (log: DayLog) => void;
  onClose: () => void;
}

const FLOW_LEVELS: { value: FlowLevel; label: string }[] = [
  { value: 'spotting', label: 'Spotting' },
  { value: 'light', label: 'Light' },
  { value: 'medium', label: 'Medium' },
  { value: 'heavy', label: 'Heavy' },
];

const MOOD_OPTIONS: { value: MoodTag; emoji: string; label: string }[] = [
  { value: 'happy', emoji: '😊', label: 'Happy' },
  { value: 'calm', emoji: '😌', label: 'Calm' },
  { value: 'sensitive', emoji: '🥹', label: 'Sensitive' },
  { value: 'irritable', emoji: '😤', label: 'Irritable' },
  { value: 'sad', emoji: '😢', label: 'Sad' },
  { value: 'anxious', emoji: '😰', label: 'Anxious' },
  { value: 'energetic', emoji: '⚡', label: 'Energetic' },
  { value: 'tired', emoji: '😴', label: 'Tired' },
];

const SYMPTOM_OPTIONS: { value: SymptomTag; label: string }[] = [
  { value: 'cramps', label: 'Cramps' },
  { value: 'headache', label: 'Headache' },
  { value: 'bloating', label: 'Bloating' },
  { value: 'backache', label: 'Backache' },
  { value: 'breast_tenderness', label: 'Breast tenderness' },
  { value: 'acne', label: 'Acne' },
  { value: 'nausea', label: 'Nausea' },
  { value: 'fatigue', label: 'Fatigue' },
  { value: 'cravings', label: 'Cravings' },
  { value: 'insomnia', label: 'Insomnia' },
];

function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
}

export default function DayLogEditor({ date, data, onSave, onClose }: Props) {
  const existing = data.logs[date];

  const [isPeriod, setIsPeriod] = useState(existing?.isPeriod ?? false);
  const [flow, setFlow] = useState<FlowLevel | undefined>(existing?.flow);
  const [moods, setMoods] = useState<MoodTag[]>(existing?.moods ?? []);
  const [symptoms, setSymptoms] = useState<SymptomTag[]>(existing?.symptoms ?? []);
  const [notes, setNotes] = useState(existing?.notes ?? '');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  function toggleMood(m: MoodTag) {
    setMoods(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]);
  }

  function toggleSymptom(s: SymptomTag) {
    setSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  }

  function handleSave() {
    const log: DayLog = {
      date,
      isPeriod,
      flow: isPeriod ? flow : undefined,
      moods,
      symptoms,
      notes: notes.trim() || undefined,
    };
    onSave(log);
  }

  function handleClear() {
    setIsPeriod(false);
    setFlow(undefined);
    setMoods([]);
    setSymptoms([]);
    setNotes('');
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">{formatDisplayDate(date)}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Period toggle */}
          <section className="editor-section">
            <button
              className={`period-toggle ${isPeriod ? 'period-toggle--on' : ''}`}
              onClick={() => { setIsPeriod(p => !p); if (isPeriod) setFlow(undefined); }}
            >
              <span className="period-toggle-dot" />
              {isPeriod ? 'Period day — tap to remove' : 'Mark as period day'}
            </button>
          </section>

          {/* Flow */}
          {isPeriod && (
            <section className="editor-section">
              <div className="section-label">Flow</div>
              <div className="pill-row">
                {FLOW_LEVELS.map(({ value, label }) => (
                  <button
                    key={value}
                    className={`pill ${flow === value ? 'pill--active' : ''}`}
                    onClick={() => setFlow(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Mood */}
          <section className="editor-section">
            <div className="section-label">Mood</div>
            <div className="emoji-grid">
              {MOOD_OPTIONS.map(({ value, emoji, label }) => (
                <button
                  key={value}
                  className={`emoji-btn ${moods.includes(value) ? 'emoji-btn--active' : ''}`}
                  onClick={() => toggleMood(value)}
                >
                  <span className="emoji-icon">{emoji}</span>
                  <span className="emoji-label">{label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Symptoms */}
          <section className="editor-section">
            <div className="section-label">Symptoms</div>
            <div className="pill-row pill-row--wrap">
              {SYMPTOM_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  className={`pill ${symptoms.includes(value) ? 'pill--active' : ''}`}
                  onClick={() => toggleSymptom(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* Notes */}
          <section className="editor-section">
            <div className="section-label">Notes</div>
            <textarea
              className="notes-input"
              placeholder="Anything else to note..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
            />
          </section>
        </div>

        <div className="modal-footer">
          <button className="btn-ghost" onClick={handleClear}>Clear</button>
          <button className="btn-primary" onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}
