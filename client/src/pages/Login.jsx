// import CSS here
import { Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  // initialize four states with useState (username, password, error, submitting)
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/products";

  async function handleSubmit(e) {
    e.preventDefault(); // needs this to avoid full-page submission and reload - clearing all React state
    setSubmitting(true);
    setError(null);
    try {
      await login({ username, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (user) {
    return <Navigate to={from} replace />;
  } else {
    return (
      <div>
        <h1>Welcome back</h1>
        <p>
          New here? <Link to="/register">Create an account</Link>
        </p>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="username">User name</label>
            <input
              type="text"
              id="username"
              placeholder="you1234"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>
      </div>
    );
  }
};

export default Login;
