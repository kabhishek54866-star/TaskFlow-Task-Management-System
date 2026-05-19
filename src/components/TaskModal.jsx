import { useState, useEffect } from 'react';
import { FiX, FiPlus, FiTrash2 } from 'react-icons/fi';
import { v4 as uuidv4 } from 'uuid';
import { useTasks } from '../context/TaskContext';

const TAG_SUGGESTIONS = ['ui', 'api', 'bug', 'feature', 'urgent', 'docs', 'refactor', 'devops', 'security', 'performance', 'mobile', 'database', 'ux', 'automation', 'meetings'];

export default function TaskModal({ isOpen, onClose, editTask }) {
  const { dispatch } = useTasks();
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', category: 'Development', status: 'todo', dueDate: '', tags: [], subtasks: [] });
  const [tagInput, setTagInput] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);

  useEffect(() => {
    if (editTask) {
      setForm({ title: editTask.title, description: editTask.description || '', priority: editTask.priority, category: editTask.category, status: editTask.status, dueDate: editTask.dueDate, tags: editTask.tags || [], subtasks: editTask.subtasks || [] });
    } else {
      setForm({ title: '', description: '', priority: 'medium', category: 'Development', status: 'todo', dueDate: new Date().toISOString().split('T')[0], tags: [], subtasks: [] });
    }
    setTagInput('');
    setSubtaskInput('');
  }, [editTask, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editTask) {
      dispatch({ type: 'UPDATE_TASK', payload: { ...editTask, ...form } });
    } else {
      dispatch({ type: 'ADD_TASK', payload: { id: uuidv4(), ...form, completed: form.status === 'completed', createdAt: new Date().toISOString() } });
    }
    onClose();
  };

  const addTag = (tag) => {
    const t = tag.trim().toLowerCase();
    if (t && !form.tags.includes(t)) setForm({ ...form, tags: [...form.tags, t] });
    setTagInput('');
    setShowTagSuggestions(false);
  };

  const removeTag = (tag) => setForm({ ...form, tags: form.tags.filter(t => t !== tag) });

  const addSubtask = () => {
    if (!subtaskInput.trim()) return;
    setForm({ ...form, subtasks: [...form.subtasks, { id: uuidv4(), title: subtaskInput.trim(), done: false }] });
    setSubtaskInput('');
  };

  const removeSubtask = (id) => setForm({ ...form, subtasks: form.subtasks.filter(s => s.id !== id) });

  const filteredSuggestions = TAG_SUGGESTIONS.filter(t => t.includes(tagInput.toLowerCase()) && !form.tags.includes(t));

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{editTask ? 'Edit Task' : 'Create New Task'}</h3>
          <button className="modal-close" onClick={onClose}><FiX /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Task Title *</label>
              <input className="form-input" placeholder="Enter task title..." value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Add a description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option>Development</option>
                  <option>Design</option>
                  <option>DevOps</option>
                  <option>Bug Fix</option>
                  <option>Management</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" className="form-input" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
              </div>
            </div>

            {/* Tags */}
            <div className="form-group">
              <label className="form-label">Tags</label>
              <div className="tags-input-wrapper">
                {form.tags.map(tag => (
                  <span key={tag} className="tag-chip">
                    {tag} <button type="button" onClick={() => removeTag(tag)}><FiX size={10} /></button>
                  </span>
                ))}
                <div className="tag-input-container">
                  <input className="tag-input" placeholder="Add tag..." value={tagInput}
                    onChange={e => { setTagInput(e.target.value); setShowTagSuggestions(true); }}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(tagInput); } }}
                    onFocus={() => setShowTagSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowTagSuggestions(false), 200)}
                  />
                  {showTagSuggestions && tagInput && filteredSuggestions.length > 0 && (
                    <div className="tag-suggestions">
                      {filteredSuggestions.slice(0, 5).map(s => (
                        <button key={s} type="button" className="tag-suggestion-item" onMouseDown={() => addTag(s)}>{s}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Subtasks */}
            <div className="form-group">
              <label className="form-label">Subtasks</label>
              <div className="subtask-list-edit">
                {form.subtasks.map(s => (
                  <div key={s.id} className="subtask-edit-item">
                    <span className={`subtask-dot ${s.done ? 'done' : ''}`} />
                    <span className="subtask-edit-title">{s.title}</span>
                    <button type="button" className="subtask-remove" onClick={() => removeSubtask(s.id)}><FiTrash2 size={12} /></button>
                  </div>
                ))}
              </div>
              <div className="subtask-add-row">
                <input className="form-input" placeholder="Add a subtask..." value={subtaskInput}
                  onChange={e => setSubtaskInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSubtask(); } }}
                />
                <button type="button" className="btn-icon-sm" onClick={addSubtask}><FiPlus /></button>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">{editTask ? 'Update Task' : 'Create Task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
