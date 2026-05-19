import { useTasks } from '../context/TaskContext';

export default function ActivityFeed() {
  const { state } = useTasks();

  return (
    <div className="section-card">
      <div className="section-header">
        <h3>Recent Activity</h3>
      </div>
      <div className="activity-list">
        {state.activity.slice(0, 8).map(item => (
          <div key={item.id} className="activity-item">
            <div className={`activity-dot ${item.type}`} />
            <div>
              <div className="activity-text" dangerouslySetInnerHTML={{ __html: item.text.replace(/"([^"]+)"/, '<strong>"$1"</strong>') }} />
              <div className="activity-time">{item.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
