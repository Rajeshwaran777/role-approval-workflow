import { Check, HelpCircle, RotateCcw, ShieldCheck, Send, X } from "lucide-react";
import { getAllowedActions } from "../utils/workflow";

function getActionIcon(status) {
  if (status === "Approved") return <Check size={16} />;
  if (status === "Rejected") return <X size={16} />;
  if (status === "Needs Clarification") return <HelpCircle size={16} />;
  if (status === "Submitted") return <Send size={16} />;
  if (status === "Closed") return <ShieldCheck size={16} />;
  if (status === "Reopened") return <RotateCcw size={16} />;

  return null;
}

function getActionClass(status) {
  if (status === "Approved") return "btn success";
  if (status === "Rejected") return "btn danger";
  if (status === "Needs Clarification") return "btn warning";
  if (status === "Submitted") return "btn primary";
  if (status === "Closed") return "btn dark";
  if (status === "Reopened") return "btn primary";

  return "btn";
}

export default function ActionButtons({ role, request, onAction, loading }) {
  const actions = getAllowedActions(role, request?.status);

  if (!actions.length) {
    return (
      <div className="no-actions">
        No actions available for this request in current status.
      </div>
    );
  }

  return (
    <div className="action-buttons">
      {actions.map((status) => (
        <button
          key={status}
          className={getActionClass(status)}
          onClick={() => onAction(status)}
          disabled={loading}
        >
          {getActionIcon(status)}
          {loading ? "Processing..." : status}
        </button>
      ))}
    </div>
  );
}