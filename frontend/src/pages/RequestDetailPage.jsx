import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, RefreshCcw } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import ActionButtons from "../components/ActionButtons";
import Loading from "../components/Loading";
import StatusBadge from "../components/StatusBadge";
import Timeline from "../components/Timeline";
import { formatDateTime, getApiErrorMessage } from "../utils/workflow";

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [request, setRequest] = useState(null);
  const [logs, setLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function loadInitialDetails() {
      try {
        const [requestResponse, logsResponse] = await Promise.all([
          api.get(`/requests/${id}`),
          api.get(`/requests/${id}/logs`),
        ]);

        if (!active) return;

        setRequest(requestResponse.data);
        setLogs(logsResponse.data);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadInitialDetails();

    return () => {
      active = false;
    };
  }, [id]);

  const fetchDetails = async () => {
    const [requestResponse, logsResponse] = await Promise.all([
      api.get(`/requests/${id}`),
      api.get(`/requests/${id}/logs`),
    ]);

    setRequest(requestResponse.data);
    setLogs(logsResponse.data);
  };

  const refreshPage = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await fetchDetails();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusAction = async (newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to change status to "${newStatus}"?`
    );

    if (!confirmed) return;

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      await api.patch(`/requests/${id}/status`, {
        status: newStatus,
      });

      setSuccess(`Request status changed to ${newStatus}`);
      await fetchDetails();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <Loading text="Loading request details..." />;
  }

  if (!request) {
    return (
      <div className="page">
        <div className="alert error">Request not found.</div>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate("/dashboard")}>
        <ArrowLeft size={16} />
        Back to Dashboard
      </button>

      <div className="page-header">
        <div>
          <p className="eyebrow">Request #{request.id}</p>
          <h1>{request.title}</h1>
          <p className="page-subtitle">{request.description}</p>
        </div>

        <button className="btn light" onClick={refreshPage}>
          <RefreshCcw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <div className="detail-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>Request Information</h2>
              <p>Current request details and workflow status.</p>
            </div>
            <StatusBadge status={request.status} />
          </div>

          <div className="info-grid">
            <div>
              <span>Category</span>
              <strong>{request.category}</strong>
            </div>

            <div>
              <span>Priority</span>
              <strong>{request.priority}</strong>
            </div>

            <div>
              <span>Created By</span>
              <strong>
                {request.createdBy?.name} ({request.createdBy?.role})
              </strong>
            </div>

            <div>
              <span>Created At</span>
              <strong>{formatDateTime(request.createdAt)}</strong>
            </div>

            <div>
              <span>Updated At</span>
              <strong>{formatDateTime(request.updatedAt)}</strong>
            </div>

            <div>
              <span>Current Status</span>
              <strong>{request.status}</strong>
            </div>
          </div>

          <div className="action-section">
            <h3>Available Actions</h3>
            <ActionButtons
              role={user?.role}
              request={request}
              loading={actionLoading}
              onAction={handleStatusAction}
            />
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>Action Timeline</h2>
              <p>Status change history for this request.</p>
            </div>
          </div>

          <Timeline logs={logs} />
        </section>
      </div>
    </div>
  );
}