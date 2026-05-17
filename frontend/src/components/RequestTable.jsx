import { Link } from "react-router-dom";
import { Eye } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDateTime } from "../utils/workflow";

export default function RequestTable({ requests }) {
  if (!requests || requests.length === 0) {
    return (
      <div className="empty-state">
        <h3>No requests found</h3>
        <p>Create a request or change the filters to see data.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="request-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Created By</th>
            <th>Created At</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {requests.map((request) => (
            <tr key={request.id}>
              <td>#{request.id}</td>
              <td>
                <strong>{request.title}</strong>
                <span className="table-description">{request.description}</span>
              </td>
              <td>{request.category}</td>
              <td>{request.priority}</td>
              <td>
                <StatusBadge status={request.status} />
              </td>
              <td>{request.createdBy?.name}</td>
              <td>{formatDateTime(request.createdAt)}</td>
              <td>
                <Link className="icon-link" to={`/requests/${request.id}`}>
                  <Eye size={16} />
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}