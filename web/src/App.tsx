import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { createUser, getUsers, type User, type UserInput } from "./api";

type FormValues = {
  name: string;
  age: string;
  city: string;
  state: string;
  pincode: string;
};

type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName, string>>;

const emptyForm: FormValues = {
  name: "",
  age: "",
  city: "",
  state: "",
  pincode: "",
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const name = values.name.trim();
  const age = Number(values.age);
  const pincode = values.pincode.trim();

  if (!name) errors.name = "Name is required.";
  else if (name.length < 2 || name.length > 100) errors.name = "Name must be 2–100 characters.";

  if (!values.age.trim()) errors.age = "Age is required.";
  else if (!Number.isInteger(age) || age < 0 || age > 120) {
    errors.age = "Enter a whole number from 0 to 120.";
  }

  if (!values.city.trim()) errors.city = "City is required.";
  if (!values.state.trim()) errors.state = "State is required.";
  if (!pincode) errors.pincode = "Pincode is required.";
  else if (pincode.length < 4 || pincode.length > 10) {
    errors.pincode = "Pincode must be 4–10 characters.";
  }

  return errors;
}

function App() {
  const [toast, setToast] = useState("");
  const location = useLocation();

  useEffect(() => {
    const message = sessionStorage.getItem("user-directory-toast");
    if (message) {
      sessionStorage.removeItem("user-directory-toast");
      setToast(message);
      const timeout = window.setTimeout(() => setToast(""), 4000);
      return () => window.clearTimeout(timeout);
    }
  }, [location.key]);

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

function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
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
  }, []);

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
            <button className="button button-secondary" onClick={() => window.location.reload()}>Try again</button>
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

function AddUser() {
  const navigate = useNavigate();
  const [values, setValues] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateField(field: FieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setApiError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const input: UserInput = {
      name: values.name.trim(),
      age: Number(values.age),
      city: values.city.trim(),
      state: values.state.trim(),
      pincode: values.pincode.trim(),
    };

    setSaving(true);
    setApiError("");
    try {
      await createUser(input);
      sessionStorage.setItem("user-directory-toast", "User added successfully.");
      navigate("/users");
    } catch (reason) {
      setApiError(reason instanceof Error ? reason.message : "Unable to save this user.");
    } finally {
      setSaving(false);
    }
  }

  function field(
    name: FieldName,
    label: string,
    options: { type?: string; placeholder?: string; min?: number; max?: number } = {},
  ) {
    const error = errors[name];
    return (
      <div className="form-field">
        <label htmlFor={name}>{label}<span className="required-mark"> *</span></label>
        <input
          id={name}
          name={name}
          type={options.type ?? "text"}
          value={values[name]}
          placeholder={options.placeholder}
          min={options.min}
          max={options.max}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          onChange={(event) => updateField(name, event.target.value)}
        />
        {error && <span className="field-error" id={`${name}-error`}>{error}</span>}
      </div>
    );
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DIRECTORY / NEW</p>
          <h1>Add a person</h1>
          <p className="subtitle">Enter the details below to add someone to your directory.</p>
        </div>
      </div>
      <section className="card form-card">
        <form onSubmit={submit} noValidate>
          <div className="form-section-heading">
            <span className="section-icon" aria-hidden="true">♙</span>
            <div>
              <h2>Personal information</h2>
              <p>All fields are required.</p>
            </div>
          </div>
          <div className="form-grid">
            {field("name", "Full name", { placeholder: "e.g. Alex Morgan" })}
            {field("age", "Age", { type: "number", placeholder: "e.g. 28", min: 0, max: 120 })}
            {field("city", "City", { placeholder: "e.g. Seattle" })}
            {field("state", "State", { placeholder: "e.g. Washington" })}
            {field("pincode", "Pincode", { placeholder: "e.g. 98101" })}
          </div>
          {apiError && <p className="form-api-error" role="alert">{apiError}</p>}
          <div className="form-actions">
            <Link className="button button-secondary" to="/users">Cancel</Link>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? <><span className="button-spinner" aria-hidden="true" /> Saving…</> : "Save person"}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

export default App;
