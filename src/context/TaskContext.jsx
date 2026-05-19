import { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const TaskContext = createContext();

const STORAGE_KEY = 'taskflow_tasks';
const ACTIVITY_KEY = 'taskflow_activity';
const POMODORO_KEY = 'taskflow_pomodoro_stats';

const defaultTasks = [
  { id: uuidv4(), title: 'Design new landing page', description: 'Create wireframes and mockups for the redesigned landing page with updated branding.', priority: 'high', category: 'Design', status: 'in-progress', completed: false, dueDate: '2026-05-20', createdAt: '2026-05-15T08:00:00Z', tags: ['ui', 'urgent'], subtasks: [{ id: uuidv4(), title: 'Create wireframes', done: true }, { id: uuidv4(), title: 'Design mockups in Figma', done: false }, { id: uuidv4(), title: 'Get stakeholder approval', done: false }] },
  { id: uuidv4(), title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment to staging.', priority: 'high', category: 'DevOps', status: 'todo', completed: false, dueDate: '2026-05-22', createdAt: '2026-05-14T10:00:00Z', tags: ['devops', 'automation'], subtasks: [{ id: uuidv4(), title: 'Write workflow YAML', done: false }, { id: uuidv4(), title: 'Add test stage', done: false }] },
  { id: uuidv4(), title: 'Write API documentation', description: 'Document all REST API endpoints with request/response examples using Swagger.', priority: 'medium', category: 'Development', status: 'todo', completed: false, dueDate: '2026-05-25', createdAt: '2026-05-13T09:00:00Z', tags: ['docs', 'api'], subtasks: [] },
  { id: uuidv4(), title: 'Fix navigation bug on mobile', description: 'The hamburger menu is not closing after selecting a link on iOS Safari.', priority: 'high', category: 'Bug Fix', status: 'in-progress', completed: false, dueDate: '2026-05-18', createdAt: '2026-05-12T14:00:00Z', tags: ['bug', 'mobile'], subtasks: [{ id: uuidv4(), title: 'Reproduce on iOS Safari', done: true }, { id: uuidv4(), title: 'Fix event listener', done: false }] },
  { id: uuidv4(), title: 'Update user onboarding flow', description: 'Simplify the registration process and add progress indicators.', priority: 'medium', category: 'Design', status: 'todo', completed: false, dueDate: '2026-05-28', createdAt: '2026-05-11T11:00:00Z', tags: ['ux', 'feature'], subtasks: [] },
  { id: uuidv4(), title: 'Database backup script', description: 'Create automated daily backup script for PostgreSQL database.', priority: 'low', category: 'DevOps', status: 'completed', completed: true, dueDate: '2026-05-15', createdAt: '2026-05-10T08:30:00Z', tags: ['devops', 'database'], subtasks: [{ id: uuidv4(), title: 'Write backup script', done: true }, { id: uuidv4(), title: 'Schedule cron job', done: true }] },
  { id: uuidv4(), title: 'Refactor authentication module', description: 'Move from session-based auth to JWT tokens for better scalability.', priority: 'medium', category: 'Development', status: 'in-progress', completed: false, dueDate: '2026-05-24', createdAt: '2026-05-09T16:00:00Z', tags: ['security', 'refactor'], subtasks: [{ id: uuidv4(), title: 'Implement JWT generation', done: true }, { id: uuidv4(), title: 'Update middleware', done: false }, { id: uuidv4(), title: 'Write unit tests', done: false }] },
  { id: uuidv4(), title: 'Team standup meeting notes', description: 'Compile and share notes from weekly standup meetings.', priority: 'low', category: 'Management', status: 'completed', completed: true, dueDate: '2026-05-16', createdAt: '2026-05-08T09:00:00Z', tags: ['meetings'], subtasks: [] },
  { id: uuidv4(), title: 'Implement dark mode toggle', description: 'Add system-level dark mode detection and manual toggle in settings.', priority: 'low', category: 'Development', status: 'todo', completed: false, dueDate: '2026-05-30', createdAt: '2026-05-07T13:00:00Z', tags: ['ui', 'feature'], subtasks: [] },
  { id: uuidv4(), title: 'Performance audit & optimization', description: 'Run Lighthouse audit, optimize images, lazy-load routes, and reduce bundle size.', priority: 'medium', category: 'Development', status: 'todo', completed: false, dueDate: '2026-05-27', createdAt: '2026-05-06T10:00:00Z', tags: ['performance'], subtasks: [{ id: uuidv4(), title: 'Run Lighthouse audit', done: false }, { id: uuidv4(), title: 'Optimize images', done: false }, { id: uuidv4(), title: 'Code-split routes', done: false }] },
];

const defaultActivity = [
  { id: uuidv4(), type: 'created', text: 'Created task "Design new landing page"', time: '2 hours ago' },
  { id: uuidv4(), type: 'completed', text: 'Completed "Database backup script"', time: '5 hours ago' },
  { id: uuidv4(), type: 'updated', text: 'Updated priority of "Fix navigation bug"', time: '1 day ago' },
  { id: uuidv4(), type: 'created', text: 'Created task "Performance audit"', time: '2 days ago' },
];

const defaultPomodoroStats = { totalSessions: 12, totalMinutes: 300, todaySessions: 2, todayMinutes: 50, streak: 5 };

function loadFromStorage(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch { return fallback; }
}

function taskReducer(state, action) {
  switch (action.type) {
    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks], activity: [{ id: uuidv4(), type: 'created', text: `Created task "${action.payload.title}"`, time: 'Just now' }, ...state.activity].slice(0, 30) };
    case 'UPDATE_TASK':
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload.id ? { ...t, ...action.payload } : t), activity: [{ id: uuidv4(), type: 'updated', text: `Updated task "${action.payload.title}"`, time: 'Just now' }, ...state.activity].slice(0, 30) };
    case 'DELETE_TASK': {
      const task = state.tasks.find(t => t.id === action.payload);
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload), activity: [{ id: uuidv4(), type: 'deleted', text: `Deleted task "${task?.title || 'Unknown'}"`, time: 'Just now' }, ...state.activity].slice(0, 30) };
    }
    case 'TOGGLE_TASK': {
      const task = state.tasks.find(t => t.id === action.payload);
      const newCompleted = !task?.completed;
      return { ...state, tasks: state.tasks.map(t => t.id === action.payload ? { ...t, completed: newCompleted, status: newCompleted ? 'completed' : 'todo' } : t), activity: [{ id: uuidv4(), type: newCompleted ? 'completed' : 'updated', text: newCompleted ? `Completed "${task?.title}"` : `Reopened "${task?.title}"`, time: 'Just now' }, ...state.activity].slice(0, 30) };
    }
    case 'TOGGLE_SUBTASK': {
      const { taskId, subtaskId } = action.payload;
      return { ...state, tasks: state.tasks.map(t => t.id === taskId ? { ...t, subtasks: (t.subtasks || []).map(s => s.id === subtaskId ? { ...s, done: !s.done } : s) } : t) };
    }
    case 'MOVE_TASK': {
      const { taskId, newStatus } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      const isCompleted = newStatus === 'completed';
      return { ...state, tasks: state.tasks.map(t => t.id === taskId ? { ...t, status: newStatus, completed: isCompleted } : t), activity: [{ id: uuidv4(), type: isCompleted ? 'completed' : 'updated', text: `Moved "${task?.title}" to ${newStatus}`, time: 'Just now' }, ...state.activity].slice(0, 30) };
    }
    case 'UPDATE_POMODORO':
      return { ...state, pomodoroStats: { ...state.pomodoroStats, ...action.payload } };
    default: return state;
  }
}

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, null, () => ({
    tasks: loadFromStorage(STORAGE_KEY, defaultTasks),
    activity: loadFromStorage(ACTIVITY_KEY, defaultActivity),
    pomodoroStats: loadFromStorage(POMODORO_KEY, defaultPomodoroStats),
  }));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(state.activity));
    localStorage.setItem(POMODORO_KEY, JSON.stringify(state.pomodoroStats));
  }, [state]);

  return <TaskContext.Provider value={{ state, dispatch }}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
}
