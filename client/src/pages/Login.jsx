// import CSS here
import {
  Link,
  useNavigate,
  useLocation,
  Navigate,
  useSearchParams,
} from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { GOOGLE_LOGIN_URL } from "../api/auth";

const Login = () => {
  // reads ?error=google from the URL. It must come before the error state below, which uses it.
  const [searchParams] = useSearchParams();
  // initialize four states with useState (username, password, error, submitting)
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // the error starts with a message when the API sent the user back after a cancelled or failed
  // Google sign-in (/login?error=google). handleSubmit clears it on the next attempt.
  const [error, setError] = useState(
    searchParams.get("error") === "google"
      ? "Google sign-in was cancelled or failed"
      : null,
  );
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
        <p>OR</p>
        {/* a plain <a>, not Link: Link only moves between this app's routes, and this goes to the API
            and then Google. No code is needed afterwards: when Google sends the user back, the page
            reloads and AuthProvider finds them with GET /users/me. A Google login from is lost during the trip
            to Google, so it's sent along as ?returnTo= and the API sends the user back there
            (see rememberReturnTo in routes/auth.js) */}
        <a href={`${GOOGLE_LOGIN_URL}?returnTo=${encodeURIComponent(from)}`}>
          Continue with Google
        </a>
      </div>
    );
  }
};

export default Login;
