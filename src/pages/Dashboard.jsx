import { useState, useMemo } from 'react';
import { useTasks } from '../context/TaskContext';
import StatsGrid from '../components/StatsGrid';
import TaskItem from '../components/TaskItem';
import CalendarWidget from '../components/CalendarWidget';
import ActivityFeed from '../components/ActivityFeed';
import PomodoroTimer from '../components/PomodoroTimer';
import TaskModal from '../components/TaskModal';

const FILTERS = ['All', 'To Do', 'In Progress', 'Completed'];

export default function Dashboard({ searchQuery }) {
  const { state } = useTasks();
  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [sortBy, setSortBy] = useState('date');

  const filtered = useMemo(() => {
    let tasks = state.tasks;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      tasks = tasks.filter(t => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q) || (t.tags || []).some(tag => tag.includes(q)));
    }
    if (filter === 'To Do') tasks = tasks.filter(t => t.status === 'todo');
    else if (filter === 'In Progress') tasks = tasks.filter(t => t.status === 'in-progress');
    else if (filter === 'Completed') tasks = tasks.filter(t => t.completed);

    // Sort
    if (sortBy === 'priority') {
      const order = { high: 0, medium: 1, low: 2 };
      tasks = [...tasks].sort((a, b) => order[a.priority] - order[b.priority]);
    } else if (sortBy === 'date') {
      tasks = [...tasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    } else if (sortBy === 'name') {
      tasks = [...tasks].sort((a, b) => a.title.localeCompare(b.title));
    }
    return tasks;
  }, [state.tasks, filter, searchQuery, sortBy]);

  const handleEdit = (task) => { setEditTask(task); setModalOpen(true); };

  return (
    <>
      <StatsGrid />
      <div className="content-grid">
        <div className="section-card">
          <div className="section-header">
            <h3>Tasks</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="date">Sort: Due Date</option>
                <option value="priority">Sort: Priority</option>
                <option value="name">Sort: Name</option>
              </select>
              <span className="count">{filtered.length} tasks</span>
            </div>
          </div>
          <div className="filter-bar">
            {FILTERS.map(f => (
              <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <div className="task-list">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <h4>No tasks found</h4>
                <p>Create a new task to get started</p>
              </div>
            ) : filtered.map(task => <TaskItem key={task.id} task={task} onEdit={handleEdit} />)}
          </div>
        </div>
        <div className="right-panel">
          <PomodoroTimer />
          <CalendarWidget />
          <ActivityFeed />
        </div>
      </div>
      <TaskModal isOpen={modalOpen} onClose={() => setModalOpen(false)} editTask={editTask} />
    </>
  );
}
