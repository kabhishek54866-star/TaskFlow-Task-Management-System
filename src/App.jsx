import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { TaskProvider } from './context/TaskContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import KanbanPage from './pages/KanbanPage';
import CalendarPage from './pages/CalendarPage';
import AnalyticsPage from './pages/AnalyticsPage';
import TaskModal from './components/TaskModal';

function PageTitle() {
  const location = useLocation();
  useEffect(() => {
    const titles = { '/': 'Dashboard', '/tasks': 'My Tasks', '/kanban': 'Kanban Board', '/calendar': 'Calendar', '/analytics': 'Analytics' };
    document.title = `TaskFlow — ${titles[location.pathname] || 'Task Management'}`;
  }, [location]);
  return null;
}

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Global keyboard shortcuts
  const handleKeyboard = useCallback((e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.key === 'n' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setModalOpen(true); }
    if (e.key === 'Escape') { setModalOpen(false); setSidebarOpen(false); }
    if (e.key === '/' && !e.ctrlKey) { e.preventDefault(); document.querySelector('.search-box input')?.focus(); }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [handleKeyboard]);

  return (
    <>
      <PageTitle />
      <div className="app-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="main-content">
          <Header
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onNewTask={() => setModalOpen(true)}
            searchQuery={searchQuery}
            onSearch={setSearchQuery}
          />
          <div className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard searchQuery={searchQuery} />} />
              <Route path="/tasks" element={<Dashboard searchQuery={searchQuery} />} />
              <Route path="/kanban" element={<KanbanPage searchQuery={searchQuery} />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Routes>
          </div>
          {/* Keyboard hints */}
          <div className="keyboard-hints">
            <span><kbd>N</kbd> New Task</span>
            <span><kbd>/</kbd> Search</span>
            <span><kbd>Esc</kbd> Close</span>
          </div>
        </main>
      </div>
      <TaskModal isOpen={modalOpen} onClose={() => setModalOpen(false)} editTask={null} />
    </>
  );
}

export default function App() {
  return (
    <TaskProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TaskProvider>
  );
}
