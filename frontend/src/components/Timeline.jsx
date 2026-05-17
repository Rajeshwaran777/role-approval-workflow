import { Clock } from "lucide-react";
import { formatDateTime } from "../utils/workflow";

export default function Timeline({ logs }) {
  if (!logs || logs.length === 0) {
    return (
      <div className="empty-timeline">
        <p>No status changes yet.</p>
      </div>
    );
  }

  return (
    <div className="timeline">
      {logs.map((log) => (
        <div className="timeline-item" key={log.id}>
          <div className="timeline-dot">
            <Clock size={14} />
          </div>

          <div className="timeline-content">
            <h4>
              {log.oldStatus} → {log.newStatus}
            </h4>
            <p>
              Changed by <strong>{log.changedBy?.name}</strong> ({log.role})
            </p>
            <span>{formatDateTime(log.timestamp)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}