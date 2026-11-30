import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUsers, type User } from "./api";

function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getUsers(controller.signal)
      .then(setUsers)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : "Unable to load users.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [requestVersion]);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DIRECTORY</p>
          <h1>People</h1>
          <p className="subtitle">Browse and manage your user directory.</p>
        </div>
        <Link className="button button-primary" to="/users/new">
          <span aria-hidden="true">＋</span> Add user
        </Link>
      </div>

      <section className="card directory-card" aria-label="User directory">
        {loading ? (
          <div className="state-panel" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>Loading users…</span>
          </div>
        ) : error ? (
          <div className="state-panel error-panel" role="alert">
            <span className="state-icon" aria-hidden="true">!</span>
            <h2>Couldn’t load the directory</h2>
            <p>{error}</p>
            <button
              className="button button-secondary"
              onClick={() => setRequestVersion((version) => version + 1)}
            >
              Try again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="state-panel">
            <span className="empty-icon" aria-hidden="true">♙</span>
            <h2>No people yet</h2>
            <p>Add the first person to get your directory started.</p>
            <Link className="button button-primary" to="/users/new">Add first user</Link>
          </div>
        ) : (
          <>
            <div className="table-summary">
              <span>All people</span>
              <span className="count-pill">{users.length} {users.length === 1 ? "person" : "people"}</span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Age</th>
                    <th scope="col">City</th>
                    <th scope="col">State</th>
                    <th scope="col">Pincode</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td><span className="person-avatar" aria-hidden="true">{user.name.trim().charAt(0).toUpperCase()}</span><strong>{user.name}</strong></td>
                      <td>{user.age}</td>
                      <td>{user.city}</td>
                      <td>{user.state}</td>
                      <td className="pincode">{user.pincode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}

export default UserList;
