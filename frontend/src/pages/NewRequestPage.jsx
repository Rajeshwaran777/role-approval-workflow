import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage, PRIORITY_OPTIONS } from "../utils/workflow";

export default function NewRequestPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    priority: "Medium",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (user?.role !== "USER") {
    return (
      <div className="page">
        <div className="alert error">
          Only users can create new approval requests.
        </div>
      </div>
    );
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/requests", form);
      navigate(`/requests/${response.data.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page narrow-page">
      <button className="back-button" onClick={() => navigate("/dashboard")}>
        <ArrowLeft size={16} />
        Back to Dashboard
      </button>

      <div className="page-header">
        <div>
          <p className="eyebrow">Create Request</p>
          <h1>New Approval Request</h1>
          <p className="page-subtitle">
            Submit a request for manager review.
          </p>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <section className="panel">
        <form className="request-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              name="title"
              placeholder="Example: Need laptop approval"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <input
              name="category"
              placeholder="Example: IT, Software, Finance"
              value={form.category}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
            >
              {PRIORITY_OPTIONS.map((priority) => (
                <option value={priority} key={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              rows="6"
              placeholder="Explain why this request is needed..."
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>

          <button className="btn primary" type="submit" disabled={loading}>
            <Send size={16} />
            {loading ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      </section>
    </div>
  );
}