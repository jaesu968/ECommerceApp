// get auth from apiFetch
import { apiFetch } from "./client";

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
