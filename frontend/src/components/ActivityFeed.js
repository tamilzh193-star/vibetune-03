import { useState, useEffect } from "react";
import API from "../services/api";
import { User } from "lucide-react";

export default function ActivityFeed() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    // Poll the notification-service via api-gateway every 2 seconds
    const interval = setInterval(() => {
      API.get("/notifications/notifications")
        .then(res => setActivities(res.data))
        .catch(err => console.error("Notification polling failed", err));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="activity-feed">
      {activities.length === 0 ? (
        <div style={{ color: "var(--text-secondary)", fontStyle: "italic", textAlign: "center", padding: "20px" }}>
          No recent activity yet. Like a song to test Kafka integration!
        </div>
      ) : (
        activities.map((act, i) => (
          <div key={i} className="activity-item" style={{ animation: i === 0 ? "fadeIn 0.5s" : "none" }}>
            <div className="activity-icon-container">
              {/* Parse act.icon if it's emoji, or just use User icon as default avatar */}
              <User size={20} />
            </div>
            <div className="activity-content">
              <span className="activity-text">{act.text}</span>
              <span className="activity-time">Just now</span>
            </div>
          </div>
        ))
      )}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}