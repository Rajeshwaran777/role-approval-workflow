import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { FilePlus, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/dashboard" className="brand">
          <ShieldCheck size={26} />
          <div>
            <h2>ApprovalFlow</h2>
            <span>Workflow System</span>
          </div>
        </Link>

        <nav className="nav-menu">
          <NavLink to="/dashboard">
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          {user?.role === "USER" && (
            <NavLink to="/requests/new">
              <FilePlus size={18} />
              New Request
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="avatar">{user?.name?.charAt(0) || "U"}</div>
            <div>
              <h4>{user?.name}</h4>
              <span>{user?.role}</span>
            </div>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}