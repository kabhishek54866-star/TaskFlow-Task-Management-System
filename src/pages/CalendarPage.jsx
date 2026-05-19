import { useState, useMemo } from 'react';
import { FiChevronLeft, FiChevronRight, FiCalendar } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';

export default function CalendarPage() {
  const { state } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const today = new Date();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();
    const result = [];
    for (let i = firstDay - 1; i >= 0; i--) result.push({ day: daysInPrev - i, current: false, date: new Date(year, month - 1, daysInPrev - i) });
    for (let i = 1; i <= daysInMonth; i++) result.push({ day: i, current: true, date: new Date(year, month, i) });
    const remaining = 42 - result.length;
    for (let i = 1; i <= remaining; i++) result.push({ day: i, current: false, date: new Date(year, month + 1, i) });
    return result;
  }, [year, month]);

  const tasksByDate = useMemo(() => {
    const map = {};
    state.tasks.forEach(t => {
      const key = t.dueDate;
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    return map;
  }, [state.tasks]);

  const getDateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const selectedTasks = selectedDate ? (tasksByDate[getDateKey(selectedDate)] || []) : [];

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="calendar-page">
      <div className="calendar-page-header">
        <div>
          <h2><FiCalendar style={{ marginRight: 8 }} />Calendar</h2>
          <p>View tasks by their due dates</p>
        </div>
      </div>

      <div className="calendar-page-grid">
        <div className="section-card calendar-full">
          <div className="calendar-full-header">
            <button className="cal-nav-btn" onClick={() => setCurrentDate(new Date(year, month - 1, 1))}><FiChevronLeft /></button>
            <h3>{monthName}</h3>
            <button className="cal-nav-btn" onClick={() => setCurrentDate(new Date(year, month + 1, 1))}><FiChevronRight /></button>
          </div>
          <div className="calendar-full-grid">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="cal-day-header">{d}</div>)}
            {days.map((d, i) => {
              const key = getDateKey(d.date);
              const dayTasks = tasksByDate[key] || [];
              const isToday = d.current && d.day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
              const isSelected = selectedDate && getDateKey(selectedDate) === key;
              return (
                <div key={i} className={`cal-day-cell ${!d.current ? 'other' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => d.current && setSelectedDate(d.date)}>
                  <span className="cal-day-num">{d.day}</span>
                  {dayTasks.length > 0 && (
                    <div className="cal-day-tasks">
                      {dayTasks.slice(0, 2).map(t => (
                        <div key={t.id} className={`cal-task-pill ${t.priority}`}>
                          {t.title.length > 14 ? t.title.slice(0, 14) + '…' : t.title}
                        </div>
                      ))}
                      {dayTasks.length > 2 && <span className="cal-more">+{dayTasks.length - 2} more</span>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="section-card calendar-sidebar">
          <div className="section-header">
            <h3>{selectedDate ? formatDate(selectedDate) : 'Select a date'}</h3>
          </div>
          <div className="calendar-task-list">
            {!selectedDate && <div className="empty-state"><div className="empty-icon">📅</div><h4>Click a date</h4><p>to see tasks due that day</p></div>}
            {selectedDate && selectedTasks.length === 0 && <div className="empty-state"><div className="empty-icon">✨</div><h4>No tasks</h4><p>Nothing due on this day</p></div>}
            {selectedTasks.map(t => (
              <div key={t.id} className="cal-sidebar-task">
                <div className={`cal-sidebar-status ${t.completed ? 'done' : t.status}`} />
                <div className="cal-sidebar-body">
                  <h4 className={t.completed ? 'completed' : ''}>{t.title}</h4>
                  <div className="cal-sidebar-meta">
                    <span className={`priority-badge ${t.priority}`}>{t.priority}</span>
                    <span className="task-category">{t.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
