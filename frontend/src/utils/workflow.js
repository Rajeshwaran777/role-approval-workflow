export const STATUS_OPTIONS = [
  "Submitted",
  "Approved",
  "Rejected",
  "Needs Clarification",
  "Closed",
  "Reopened",
];

export const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Urgent"];

export function getAllowedActions(role, currentStatus) {
  if (role === "USER") {
    if (currentStatus === "Needs Clarification") {
      return ["Submitted"];
    }

    return [];
  }

  if (role === "MANAGER") {
    if (currentStatus === "Submitted") {
      return ["Approved", "Rejected", "Needs Clarification"];
    }

    return [];
  }

  if (role === "ADMIN") {
    if (currentStatus === "Approved") {
      return ["Closed"];
    }

    if (currentStatus === "Closed") {
      return ["Reopened"];
    }

    return [];
  }

  return [];
}

export function formatDateTime(value) {
  if (!value) return "-";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getApiErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    "Something went wrong"
  );
}