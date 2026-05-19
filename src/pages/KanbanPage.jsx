import { useState } from 'react';
import { FiMoreVertical, FiPlus, FiCheck, FiClock, FiAlertCircle, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';
import TaskModal from '../components/TaskModal';

const COLUMNS = [
  { id: 'todo', title: 'To Do', icon: <FiAlertCircle />, color: 'var(--info)' },
  { id: 'in-progress', title: 'In Progress', icon: <FiClock />, color: 'var(--warning)' },
  { id: 'completed', title: 'Completed', icon: <FiCheck />, color: 'var(--success)' },
];

export default function KanbanPage({ searchQuery }) {
  const { state, dispatch } = useTasks();
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const getColumnTasks = (colId) => {
    let tasks = state.tasks.filter(t => t.status === colId);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      tasks = tasks.filter(t => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q));
    }
    return tasks;
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    setDraggedTask(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(colId);
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    if (draggedTask && draggedTask.status !== colId) {
      dispatch({ type: 'MOVE_TASK', payload: { taskId: draggedTask.id, newStatus: colId } });
    }
    setDraggedTask(null);
    setDragOverColumn(null);
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <>
      <div className="kanban-header">
        <div>
          <h2 className="kanban-title">Kanban Board</h2>
          <p className="kanban-subtitle">Drag and drop tasks between columns to update their status</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditTask(null); setModalOpen(true); }}>
          <FiPlus /> New Task
        </button>
      </div>

      <div className="kanban-board">
        {COLUMNS.map(col => {
          const tasks = getColumnTasks(col.id);
          return (
            <div key={col.id}
              className={`kanban-column ${dragOverColumn === col.id ? 'drag-over' : ''}`}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={() => setDragOverColumn(null)}
              onDrop={(e) => handleDrop(e, col.id)}>
              <div className="kanban-col-header">
                <div className="kanban-col-title">
                  <span className="kanban-col-dot" style={{ background: col.color }} />
                  <h3>{col.title}</h3>
                  <span className="kanban-col-count">{tasks.length}</span>
                </div>
              </div>
              <div className="kanban-col-body">
                {tasks.map(task => {
                  const subtasks = task.subtasks || [];
                  const done = subtasks.filter(s => s.done).length;
                  return (
                    <div key={task.id} className="kanban-card" draggable
                      onDragStart={(e) => handleDragStart(e, task)}
                      onDragEnd={handleDragEnd}>
                      <div className="kanban-card-header">
                        <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
                        <div className="kanban-card-actions">
                          <button onClick={() => { setEditTask(task); setModalOpen(true); }}><FiEdit2 size={13} /></button>
                          <button onClick={() => dispatch({ type: 'DELETE_TASK', payload: task.id })}><FiTrash2 size={13} /></button>
                        </div>
                      </div>
                      <h4 className="kanban-card-title">{task.title}</h4>
                      {task.description && <p className="kanban-card-desc">{task.description}</p>}
                      {subtasks.length > 0 && (
                        <div className="kanban-card-progress">
                          <div className="subtask-progress-bar"><div className="subtask-progress-fill" style={{ width: `${(done / subtasks.length) * 100}%` }} /></div>
                          <span>{done}/{subtasks.length}</span>
                        </div>
                      )}
                      <div className="kanban-card-footer">
                        <span className="task-category">{task.category}</span>
                        <span className="task-date">📅 {formatDate(task.dueDate)}</span>
                      </div>
                      {(task.tags || []).length > 0 && (
                        <div className="kanban-card-tags">
                          {task.tags.slice(0, 3).map(t => <span key={t} className="task-tag">#{t}</span>)}
                        </div>
                      )}
                    </div>
                  );
                })}
                {tasks.length === 0 && (
                  <div className="kanban-empty">
                    <p>No tasks</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <TaskModal isOpen={modalOpen} onClose={() => setModalOpen(false)} editTask={editTask} />
    </>
  );
}
