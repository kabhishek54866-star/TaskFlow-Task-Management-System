import { useState, useEffect, useRef } from 'react';
import { FiPlay, FiPause, FiRotateCcw, FiCoffee, FiZap } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';

const MODES = { focus: { label: 'Focus', duration: 25 * 60, color: 'var(--accent)' }, short: { label: 'Short Break', duration: 5 * 60, color: 'var(--success)' }, long: { label: 'Long Break', duration: 15 * 60, color: 'var(--info)' } };

export default function PomodoroTimer() {
  const { state, dispatch } = useTasks();
  const [mode, setMode] = useState('focus');
  const [timeLeft, setTimeLeft] = useState(MODES.focus.duration);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(state.pomodoroStats.todaySessions);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && running) {
      setRunning(false);
      if (mode === 'focus') {
        const newSessions = sessions + 1;
        setSessions(newSessions);
        dispatch({ type: 'UPDATE_POMODORO', payload: { totalSessions: state.pomodoroStats.totalSessions + 1, totalMinutes: state.pomodoroStats.totalMinutes + 25, todaySessions: newSessions, todayMinutes: state.pomodoroStats.todayMinutes + 25 } });
        // Auto switch to break
        const nextMode = newSessions % 4 === 0 ? 'long' : 'short';
        setMode(nextMode);
        setTimeLeft(MODES[nextMode].duration);
      } else {
        setMode('focus');
        setTimeLeft(MODES.focus.duration);
      }
    }
    return () => clearInterval(intervalRef.current);
  }, [running, timeLeft]);

  const switchMode = (m) => { setMode(m); setTimeLeft(MODES[m].duration); setRunning(false); };
  const toggle = () => setRunning(!running);
  const reset = () => { setRunning(false); setTimeLeft(MODES[mode].duration); };

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const progress = 1 - timeLeft / MODES[mode].duration;
  const circumference = 2 * Math.PI * 70;

  return (
    <div className="section-card pomodoro-widget">
      <div className="section-header">
        <h3><FiZap style={{ marginRight: 6 }} /> Focus Timer</h3>
        <span className="pomodoro-sessions">{sessions} sessions today</span>
      </div>
      <div className="pomodoro-body">
        <div className="pomodoro-modes">
          {Object.entries(MODES).map(([key, val]) => (
            <button key={key} className={`pomodoro-mode-btn ${mode === key ? 'active' : ''}`} onClick={() => switchMode(key)}>
              {key === 'focus' ? <FiZap size={12} /> : <FiCoffee size={12} />} {val.label}
            </button>
          ))}
        </div>

        <div className="pomodoro-ring-container">
          <svg className="pomodoro-ring" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r="70" fill="none" stroke="var(--border)" strokeWidth="6" />
            <circle cx="80" cy="80" r="70" fill="none" stroke={MODES[mode].color} strokeWidth="6" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
              style={{ transition: 'stroke-dashoffset 1s linear', transform: 'rotate(-90deg)', transformOrigin: 'center' }} />
          </svg>
          <div className="pomodoro-time">
            <span className="pomodoro-digits">{mins}:{secs}</span>
            <span className="pomodoro-mode-label">{MODES[mode].label}</span>
          </div>
        </div>

        <div className="pomodoro-controls">
          <button className="pomodoro-btn secondary" onClick={reset} title="Reset"><FiRotateCcw /></button>
          <button className={`pomodoro-btn primary ${running ? 'active' : ''}`} onClick={toggle}>
            {running ? <FiPause /> : <FiPlay />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
