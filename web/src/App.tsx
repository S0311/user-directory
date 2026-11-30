import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import AddUser from "./AddUser";
import UserList from "./UserList";

function getToastMessage(state: unknown): string | undefined {
  if (typeof state !== "object" || state === null || !("toast" in state)) {
    return undefined;
  }

  const message = (state as { toast?: unknown }).toast;
  return typeof message === "string" ? message : undefined;
}

function App() {
  const [toast, setToast] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const message = getToastMessage(location.state);
    if (message) {
      setToast(message);
      navigate(`${location.pathname}${location.search}${location.hash}`, {
        replace: true,
        state: null,
      });
    }
  }, [location.hash, location.key, location.pathname, location.search, location.state, navigate]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = globalThis.setTimeout(() => setToast(""), 4000);
    return () => globalThis.clearTimeout(timeout);
  }, [toast]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/users" aria-label="User Directory home">
          <span className="brand-mark" aria-hidden="true">U</span>
          <span>User Directory</span>
        </Link>
        <nav aria-label="Main navigation">
          <NavLink to="/users" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            List
          </NavLink>
          <NavLink to="/users/new" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Add user
          </NavLink>
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<Navigate to="/users" replace />} />
          <Route path="/users" element={<UserList />} />
          <Route path="/users/new" element={<AddUser />} />
          <Route path="*" element={<Navigate to="/users" replace />} />
        </Routes>
      </main>

      {toast && (
        <div className="toast" role="status">
          <span className="toast-check" aria-hidden="true">✓</span>
          {toast}
          <button className="toast-close" type="button" aria-label="Dismiss notification" onClick={() => setToast("")}>×</button>
        </div>
      )}
    </div>
  );
}

export default App;
