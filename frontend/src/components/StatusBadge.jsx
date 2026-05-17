export default function StatusBadge({ status }) {
  const className = status
    ? status.toLowerCase().replaceAll(" ", "-")
    : "unknown";

  return <span className={`status-badge ${className}`}>{status || "-"}</span>;
}