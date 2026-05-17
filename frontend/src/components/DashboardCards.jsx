import {
  CheckCircle,
  Clock,
  FileText,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

const cards = [
  {
    key: "total",
    label: "Total Requests",
    icon: FileText,
  },
  {
    key: "submitted",
    label: "Submitted",
    icon: Clock,
  },
  {
    key: "approved",
    label: "Approved",
    icon: CheckCircle,
  },
  {
    key: "rejected",
    label: "Rejected",
    icon: XCircle,
  },
  {
    key: "needsClarification",
    label: "Needs Clarification",
    icon: HelpCircle,
  },
  {
    key: "closed",
    label: "Closed",
    icon: ShieldCheck,
  },
  {
    key: "reopened",
    label: "Reopened",
    icon: RotateCcw,
  },
];

export default function DashboardCards({ summary }) {
  return (
    <div className="dashboard-cards">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div className="dashboard-card" key={card.key}>
            <div>
              <p>{card.label}</p>
              <h3>{summary?.[card.key] ?? 0}</h3>
            </div>
            <div className="card-icon">
              <Icon size={22} />
            </div>
          </div>
        );
      })}
    </div>
  );
}