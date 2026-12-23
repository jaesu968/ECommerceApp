// get auth from apiFetch
import { apiFetch, BASE } from "./client";

// where the "Continue with Google" link points. It's a full page change, not a fetch,
// so it's an address instead of a function. Kept here so only src/api/ knows the API's address.
export const GOOGLE_LOGIN_URL = `${BASE}/auth/google`;

export function register(user) {
  return apiFetch("/register", {
    method: "POST",
    body: user,
  });
}

export function login(credentials) {
  return apiFetch("/login", {
    method: "POST",
    body: credentials,
  });
}

export function logout() {
  return apiFetch("/logout", {
    method: "POST",
  });
}

export async function getCurrentUser() {
  try {
    return await apiFetch("/users/me");
  } catch (error) {
    if (error.status === 401) {
      return null;
    } else {
      throw error;
    }
  }
}
