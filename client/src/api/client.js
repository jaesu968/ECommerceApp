// a helper that every API call goes through.
// it holds the API's address and shared settings, and handles errors.

const BASE = import.meta.env.VITE_API_URL;

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    credentials: "include",
    ...options,
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}
