import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiCheckSquare, FiCalendar, FiBarChart2, FiColumns, FiFolder, FiZap } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const { state } = useTasks();
  const pendingCount = state.tasks.filter(t => !t.completed).length;
  const overdueCount = state.tasks.filter(t => !t.completed && new Date(t.dueDate) < new Date()).length;

  const navItems = [
    { icon: <FiHome />, label: 'Dashboard', path: '/' },
    { icon: <FiColumns />, label: 'Kanban Board', path: '/kanban' },
    { icon: <FiCheckSquare />, label: 'My Tasks', path: '/tasks', badge: pendingCount },
    { icon: <FiCalendar />, label: 'Calendar', path: '/calendar' },
    { icon: <FiBarChart2 />, label: 'Analytics', path: '/analytics' },
  ];

  const categories = [
    { label: 'Development', color: '#3b82f6', count: state.tasks.filter(t => t.category === 'Development').length },
    { label: 'Design', color: '#a78bfa', count: state.tasks.filter(t => t.category === 'Design').length },
    { label: 'DevOps', color: '#10b981', count: state.tasks.filter(t => t.category === 'DevOps').length },
    { label: 'Bug Fix', color: '#ef4444', count: state.tasks.filter(t => t.category === 'Bug Fix').length },
    { label: 'Management', color: '#f59e0b', count: state.tasks.filter(t => t.category === 'Management').length },
  ];

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">T</div>
          <div className="sidebar-brand">
            <h1>TaskFlow</h1>
            <span>Project Management</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Main Menu</div>
          {navItems.map(item => (
            <Link key={item.path} to={item.path} className={`nav-item ${location.pathname === item.path ? 'active' : ''}`} onClick={onClose}>
              <span className="icon">{item.icon}</span>
              {item.label}
              {item.badge > 0 && <span className="badge">{item.badge}</span>}
            </Link>
          ))}

          <div className="nav-section-title" style={{ marginTop: 12 }}>Categories</div>
          {categories.map(cat => (
            <div key={cat.label} className="nav-item" style={{ cursor: 'default' }}>
              <span className="icon"><FiFolder style={{ color: cat.color }} /></span>
              {cat.label}
              <span className="badge" style={{ background: 'var(--bg-input)', color: 'var(--text-muted)' }}>{cat.count}</span>
            </div>
          ))}

          {overdueCount > 0 && (
            <>
              <div className="nav-section-title" style={{ marginTop: 12 }}>Alerts</div>
              <div className="nav-item" style={{ color: 'var(--danger)', cursor: 'default' }}>
                <span className="icon"><FiZap /></span>
                Overdue Tasks
                <span className="badge" style={{ background: 'var(--danger)' }}>{overdueCount}</span>
              </div>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">JD</div>
            <div className="user-info">
              <h4>John Doe</h4>
              <span>john@taskflow.io</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
