// a helper that every API call goes through.
// it holds the API's address and shared settings, and handles errors.

// exported so api/auth.js can build GOOGLE_LOGIN_URL; pages should still never use it directly
export const BASE = import.meta.env.VITE_API_URL;

export async function apiFetch(path, options = {}) {
  const config = {
    credentials: "include",
    ...options,
  };

  if (options.body) {
    config.headers = {
      "Content-Type": "application/json",
    };
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${BASE}${path}`, config);
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.message || `Request failed (${response.status})`,
    );
    error.status = response.status;
    throw error;
  }

  return data;
}
