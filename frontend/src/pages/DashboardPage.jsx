import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus, RefreshCcw, Search } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import DashboardCards from "../components/DashboardCards";
import RequestTable from "../components/RequestTable";
import Loading from "../components/Loading";
import { getApiErrorMessage, STATUS_OPTIONS } from "../utils/workflow";

function getDefaultFilters(role) {
  return {
    status: role === "MANAGER" ? "Submitted" : "",
    category: "",
    from: "",
    to: "",
  };
}

function buildQuery(filters, page) {
  const params = new URLSearchParams();

  params.set("page", page);
  params.set("size", 10);

  if (filters.status) params.set("status", filters.status);
  if (filters.category) params.set("category", filters.category);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);

  return params.toString();
}

export default function DashboardPage() {
  const { user } = useAuth();

  const [summary, setSummary] = useState(null);
  const [requests, setRequests] = useState([]);
  const [pageData, setPageData] = useState(null);

  const [filters, setFilters] = useState(() => getDefaultFilters(user?.role));
  const [page, setPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState("");

  const endpoint = user?.role === "USER" ? "/my-requests" : "/requests";

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const initialFilters = getDefaultFilters(user?.role);
        const query = buildQuery(initialFilters, 0);

        const [summaryResponse, requestsResponse] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get(`${endpoint}?${query}`),
        ]);

        if (!active) return;

        setSummary(summaryResponse.data);
        setRequests(requestsResponse.data.content || []);
        setPageData(requestsResponse.data);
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

    loadInitialData();

    return () => {
      active = false;
    };
  }, [endpoint, user?.role]);

  const fetchRequests = async (nextFilters, nextPage) => {
    const query = buildQuery(nextFilters, nextPage);
    const response = await api.get(`${endpoint}?${query}`);

    setRequests(response.data.content || []);
    setPageData(response.data);
  };

  const refreshDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const query = buildQuery(filters, page);

      const [summaryResponse, requestsResponse] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get(`${endpoint}?${query}`),
      ]);

      setSummary(summaryResponse.data);
      setRequests(requestsResponse.data.content || []);
      setPageData(requestsResponse.data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleFilterSubmit = async (event) => {
    event.preventDefault();

    setTableLoading(true);
    setError("");
    setPage(0);

    try {
      await fetchRequests(filters, 0);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setTableLoading(false);
    }
  };

  const clearFilters = async () => {
    const nextFilters = getDefaultFilters(user?.role);

    setFilters(nextFilters);
    setPage(0);
    setTableLoading(true);
    setError("");

    try {
      await fetchRequests(nextFilters, 0);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setTableLoading(false);
    }
  };

  const goToPage = async (nextPage) => {
    setPage(nextPage);
    setTableLoading(true);
    setError("");

    try {
      await fetchRequests(filters, nextPage);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setTableLoading(false);
    }
  };

  if (loading) {
    return <Loading text="Loading dashboard..." />;
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">{user?.role} Dashboard</p>
          <h1>Approval Requests</h1>
          <p className="page-subtitle">
            Manage request workflow based on your assigned role.
          </p>
        </div>

        <div className="header-actions">
          <button className="btn light" onClick={refreshDashboard}>
            <RefreshCcw size={16} />
            Refresh
          </button>

          {user?.role === "USER" && (
            <Link className="btn primary" to="/requests/new">
              <FilePlus size={16} />
              New Request
            </Link>
          )}
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <DashboardCards summary={summary} />

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2>Request List</h2>
            <p>
              {user?.role === "MANAGER"
                ? "Manager view is focused on submitted requests by default."
                : "Search and filter requests."}
            </p>
          </div>
        </div>

        <form className="filters" onSubmit={handleFilterSubmit}>
          <div className="filter-group">
            <label>Status</label>
            <select
              value={filters.status}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  status: event.target.value,
                }))
              }
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Category</label>
            <input
              value={filters.category}
              placeholder="Example: IT"
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  category: event.target.value,
                }))
              }
            />
          </div>

          <div className="filter-group">
            <label>From</label>
            <input
              type="date"
              value={filters.from}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  from: event.target.value,
                }))
              }
            />
          </div>

          <div className="filter-group">
            <label>To</label>
            <input
              type="date"
              value={filters.to}
              onChange={(event) =>
                setFilters((prev) => ({
                  ...prev,
                  to: event.target.value,
                }))
              }
            />
          </div>

          <div className="filter-actions">
            <button className="btn primary" type="submit">
              <Search size={15} />
              Apply
            </button>

            <button className="btn light" type="button" onClick={clearFilters}>
              Clear
            </button>
          </div>
        </form>

        {tableLoading ? (
          <Loading text="Loading requests..." />
        ) : (
          <RequestTable requests={requests} />
        )}

        <div className="pagination">
          <button
            className="btn light"
            disabled={page <= 0}
            onClick={() => goToPage(Math.max(page - 1, 0))}
          >
            Previous
          </button>

          <span>
            Page {(pageData?.page ?? 0) + 1} of {pageData?.totalPages || 1}
          </span>

          <button
            className="btn light"
            disabled={pageData?.last}
            onClick={() => goToPage(page + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}