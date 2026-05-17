import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Lock, ShieldCheck } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/workflow";

const demoAccounts = [
  {
    label: "User",
    email: "user@example.com",
    password: "123456",
  },
  {
    label: "Manager",
    email: "manager@example.com",
    password: "123456",
  },
  {
    label: "Admin",
    email: "admin@example.com",
    password: "123456",
  },
];

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("user@example.com");
  const [password, setPassword] = useState("123456");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const selectDemoAccount = (account) => {
    setEmail(account.email);
    setPassword(account.password);
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <ShieldCheck size={42} />
          <h1>Role Based Approval Workflow</h1>
          <p>
            A React + Spring Boot workflow system with JWT authentication,
            role-based access, approval transitions, and action logs.
          </p>
        </div>
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">
            <Lock size={24} />
          </div>
          <h2>Login</h2>
          <p>Select a demo role or enter credentials manually.</p>
        </div>

        {error && <div className="alert error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <button className="btn primary full" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="demo-box">
          <h4>Demo Accounts</h4>

          {demoAccounts.map((account) => (
            <button
              key={account.email}
              type="button"
              className="demo-account"
              onClick={() => selectDemoAccount(account)}
            >
              <strong>{account.label}</strong>
              <span>{account.email} / 123456</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}