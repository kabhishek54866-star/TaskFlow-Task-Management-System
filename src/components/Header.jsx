import { FiSearch, FiBell, FiPlus, FiMenu } from 'react-icons/fi';

export default function Header({ onToggleSidebar, onNewTask, searchQuery, onSearch }) {
  return (
    <header className="top-header">
      <div className="header-left">
        <button className="mobile-toggle" onClick={onToggleSidebar}><FiMenu /></button>
        <div>
          <h2>Dashboard</h2>
          <p>Track and manage your project tasks</p>
        </div>
      </div>
      <div className="header-actions">
        <div className="search-box">
          <FiSearch className="icon" />
          <input type="text" placeholder="Search tasks..." value={searchQuery} onChange={e => onSearch(e.target.value)} />
        </div>
        <button className="icon-btn" title="Notifications">
          <FiBell />
          <span className="dot" />
        </button>
        <button className="btn-primary" onClick={onNewTask} id="new-task-btn">
          <FiPlus /> <span>New Task</span>
        </button>
      </div>
    </header>
  );
}
