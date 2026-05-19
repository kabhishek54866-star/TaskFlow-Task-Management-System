import { FiCheckCircle, FiClock, FiAlertCircle, FiTrendingUp, FiList } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';

export default function StatsGrid() {
  const { state } = useTasks();
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const inProgress = state.tasks.filter(t => t.status === 'in-progress').length;
  const overdue = state.tasks.filter(t => !t.completed && new Date(t.dueDate) < new Date()).length;

  const stats = [
    { label: 'Total Tasks', value: total, icon: <FiList />, color: 'purple', trend: '+12%', up: true },
    { label: 'In Progress', value: inProgress, icon: <FiClock />, color: 'blue', trend: '+5%', up: true },
    { label: 'Completed', value: completed, icon: <FiCheckCircle />, color: 'green', trend: '+18%', up: true },
    { label: 'Overdue', value: overdue, icon: <FiAlertCircle />, color: 'orange', trend: overdue > 0 ? `-${overdue}` : '0', up: overdue === 0 },
  ];

  return (
    <div className="stats-grid">
      {stats.map(s => (
        <div key={s.label} className={`stat-card ${s.color}`}>
          <div className="stat-header">
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <span className={`stat-trend ${s.up ? 'up' : 'down'}`}>
              <FiTrendingUp /> {s.trend}
            </span>
          </div>
          <div className="stat-value">{s.value}</div>
          <div className="stat-label">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
