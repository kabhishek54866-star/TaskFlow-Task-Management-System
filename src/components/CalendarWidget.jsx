import { useState, useMemo } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useTasks } from '../context/TaskContext';

export default function CalendarWidget() {
  const { state } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());
  const today = new Date();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();
    const result = [];
    for (let i = firstDay - 1; i >= 0; i--) result.push({ day: daysInPrev - i, current: false });
    for (let i = 1; i <= daysInMonth; i++) result.push({ day: i, current: true });
    const remaining = 42 - result.length;
    for (let i = 1; i <= remaining; i++) result.push({ day: i, current: false });
    return result;
  }, [year, month]);

  const taskDates = useMemo(() => {
    const set = new Set();
    state.tasks.forEach(t => {
      const d = new Date(t.dueDate);
      if (d.getMonth() === month && d.getFullYear() === year) set.add(d.getDate());
    });
    return set;
  }, [state.tasks, month, year]);

  const prev = () => setCurrentDate(new Date(year, month - 1, 1));
  const next = () => setCurrentDate(new Date(year, month + 1, 1));

  return (
    <div className="section-card">
      <div className="calendar-widget">
        <div className="calendar-header">
          <h4>{monthName}</h4>
          <div className="calendar-nav">
            <button onClick={prev}><FiChevronLeft /></button>
            <button onClick={next}><FiChevronRight /></button>
          </div>
        </div>
        <div className="calendar-grid">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} className="calendar-day-label">{d}</div>)}
          {days.map((d, i) => {
            const isToday = d.current && d.day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            const hasTask = d.current && taskDates.has(d.day);
            return <div key={i} className={`calendar-day ${isToday ? 'today' : ''} ${hasTask ? 'has-task' : ''} ${!d.current ? 'other-month' : ''}`}>{d.day}</div>;
          })}
        </div>
      </div>
    </div>
  );
}
