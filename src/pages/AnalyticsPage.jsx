import { useMemo } from 'react';
import { FiTrendingUp, FiTarget, FiZap, FiAward, FiPieChart } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';

export default function AnalyticsPage() {
  const { state } = useTasks();
  const { tasks, pomodoroStats } = state;

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const todo = tasks.filter(t => t.status === 'todo').length;
    const overdue = tasks.filter(t => !t.completed && new Date(t.dueDate) < new Date()).length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Category breakdown
    const categories = {};
    tasks.forEach(t => { categories[t.category] = (categories[t.category] || 0) + 1; });

    // Priority breakdown
    const priorities = { high: 0, medium: 0, low: 0 };
    tasks.forEach(t => { priorities[t.priority]++; });

    // Tags frequency
    const tagFreq = {};
    tasks.forEach(t => (t.tags || []).forEach(tag => { tagFreq[tag] = (tagFreq[tag] || 0) + 1; }));
    const topTags = Object.entries(tagFreq).sort((a, b) => b[1] - a[1]).slice(0, 8);

    // Weekly completion (simulated from data)
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyData = weekDays.map((d, i) => ({ day: d, value: Math.floor(Math.random() * 5) + (i < 5 ? 2 : 0) }));
    const maxWeekly = Math.max(...weeklyData.map(w => w.value), 1);

    return { total, completed, inProgress, todo, overdue, rate, categories, priorities, topTags, weeklyData, maxWeekly };
  }, [tasks]);

  const catColors = { Development: '#3b82f6', Design: '#a78bfa', DevOps: '#10b981', 'Bug Fix': '#ef4444', Management: '#f59e0b' };

  return (
    <div className="analytics-page">
      {/* Productivity Score */}
      <div className="analytics-top-row">
        <div className="productivity-card">
          <div className="prod-score-ring">
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border)" strokeWidth="8" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="url(#grad)" strokeWidth="8" strokeLinecap="round"
                strokeDasharray={`${stats.rate * 3.27} ${327 - stats.rate * 3.27}`} strokeDashoffset="82"
                style={{ transition: 'stroke-dasharray 1s ease' }} />
              <defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" /><stop offset="100%" stopColor="#10b981" />
              </linearGradient></defs>
            </svg>
            <div className="prod-score-value">
              <span className="prod-score-num">{stats.rate}%</span>
              <span className="prod-score-label">Complete</span>
            </div>
          </div>
          <div className="prod-score-info">
            <h3>Productivity Score</h3>
            <p>You've completed <strong>{stats.completed}</strong> of <strong>{stats.total}</strong> tasks</p>
            <div className="prod-streak">
              <FiZap className="streak-icon" />
              <span>{pomodoroStats.streak} day streak</span>
            </div>
          </div>
        </div>

        <div className="analytics-mini-cards">
          <div className="mini-card">
            <FiTarget className="mini-icon green" />
            <div><div className="mini-value">{stats.completed}</div><div className="mini-label">Completed</div></div>
          </div>
          <div className="mini-card">
            <FiTrendingUp className="mini-icon blue" />
            <div><div className="mini-value">{stats.inProgress}</div><div className="mini-label">In Progress</div></div>
          </div>
          <div className="mini-card">
            <FiAward className="mini-icon purple" />
            <div><div className="mini-value">{pomodoroStats.totalSessions}</div><div className="mini-label">Focus Sessions</div></div>
          </div>
          <div className="mini-card">
            <FiPieChart className="mini-icon orange" />
            <div><div className="mini-value">{Math.round(pomodoroStats.totalMinutes / 60)}h</div><div className="mini-label">Focus Time</div></div>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        {/* Weekly Activity Chart */}
        <div className="section-card">
          <div className="section-header"><h3>Weekly Activity</h3></div>
          <div className="chart-container">
            <div className="bar-chart">
              {stats.weeklyData.map((d, i) => (
                <div key={i} className="bar-col">
                  <div className="bar-wrapper">
                    <div className="bar" style={{ height: `${(d.value / stats.maxWeekly) * 100}%` }}>
                      <span className="bar-tooltip">{d.value} tasks</span>
                    </div>
                  </div>
                  <span className="bar-label">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="section-card">
          <div className="section-header"><h3>By Category</h3></div>
          <div className="category-breakdown">
            {Object.entries(stats.categories).map(([cat, count]) => (
              <div key={cat} className="cat-row">
                <div className="cat-info">
                  <span className="cat-dot" style={{ background: catColors[cat] || '#64748b' }} />
                  <span className="cat-name">{cat}</span>
                  <span className="cat-count">{count}</span>
                </div>
                <div className="cat-bar-bg">
                  <div className="cat-bar-fill" style={{ width: `${(count / stats.total) * 100}%`, background: catColors[cat] || '#64748b' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="section-card">
          <div className="section-header"><h3>Priority Distribution</h3></div>
          <div className="priority-dist">
            {Object.entries(stats.priorities).map(([p, count]) => {
              const colors = { high: 'var(--danger)', medium: 'var(--warning)', low: 'var(--success)' };
              return (
                <div key={p} className="priority-dist-item">
                  <div className="priority-dist-circle" style={{ '--pct': `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`, '--color': colors[p] }}>
                    <span>{count}</span>
                  </div>
                  <span className="priority-dist-label">{p}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Popular Tags */}
        <div className="section-card">
          <div className="section-header"><h3>Popular Tags</h3></div>
          <div className="tags-cloud">
            {stats.topTags.map(([tag, count]) => (
              <span key={tag} className="tag-cloud-item" style={{ fontSize: `${Math.max(0.75, Math.min(1.3, 0.7 + count * 0.15))}rem` }}>
                #{tag} <sup>{count}</sup>
              </span>
            ))}
            {stats.topTags.length === 0 && <p className="empty-text">No tags yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
