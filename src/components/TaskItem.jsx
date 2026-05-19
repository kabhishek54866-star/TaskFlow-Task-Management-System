import { useState } from 'react';
import { FiEdit2, FiTrash2, FiCheck, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';

export default function TaskItem({ task, onEdit }) {
  const { dispatch } = useTasks();
  const [expanded, setExpanded] = useState(false);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const subtasks = task.subtasks || [];
  const subtasksDone = subtasks.filter(s => s.done).length;
  const subtaskProgress = subtasks.length > 0 ? Math.round((subtasksDone / subtasks.length) * 100) : 0;

  const isOverdue = !task.completed && new Date(task.dueDate) < new Date();

  return (
    <div className={`task-item ${isOverdue ? 'overdue' : ''}`}>
      <button className={`task-checkbox ${task.completed ? 'checked' : ''}`} onClick={() => dispatch({ type: 'TOGGLE_TASK', payload: task.id })} title="Toggle completion">
        {task.completed && <FiCheck />}
      </button>
      <div className="task-body">
        <div className={`task-title ${task.completed ? 'completed' : ''}`}>{task.title}</div>
        {task.description && <div className="task-desc">{task.description}</div>}
        
        {/* Subtask Progress Bar */}
        {subtasks.length > 0 && (
          <div className="subtask-progress-wrapper">
            <div className="subtask-progress-bar">
              <div className="subtask-progress-fill" style={{ width: `${subtaskProgress}%` }} />
            </div>
            <span className="subtask-progress-text">{subtasksDone}/{subtasks.length}</span>
            <button className="subtask-toggle-btn" onClick={() => setExpanded(!expanded)}>
              {expanded ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />}
            </button>
          </div>
        )}

        {/* Expanded Subtasks */}
        {expanded && subtasks.length > 0 && (
          <div className="subtask-checklist">
            {subtasks.map(s => (
              <label key={s.id} className="subtask-check-item">
                <input type="checkbox" checked={s.done} onChange={() => dispatch({ type: 'TOGGLE_SUBTASK', payload: { taskId: task.id, subtaskId: s.id } })} />
                <span className={`subtask-check-label ${s.done ? 'done' : ''}`}>{s.title}</span>
              </label>
            ))}
          </div>
        )}

        <div className="task-meta">
          <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
          <span className="task-category">{task.category}</span>
          <span className={`task-date ${isOverdue ? 'overdue-text' : ''}`}>📅 {formatDate(task.dueDate)}</span>
          {(task.tags || []).map(tag => (
            <span key={tag} className="task-tag">#{tag}</span>
          ))}
        </div>
      </div>
      <div className="task-actions">
        <button className="task-action-btn" onClick={() => onEdit(task)} title="Edit"><FiEdit2 /></button>
        <button className="task-action-btn delete" onClick={() => dispatch({ type: 'DELETE_TASK', payload: task.id })} title="Delete"><FiTrash2 /></button>
      </div>
    </div>
  );
}
