// import AuthContext and appropriate hooks
import { AuthContext } from "./AuthContext";
import {
  getCurrentUser,
  login as apiLogin,
  register as apiRegister,
  logout as apiLogout,
} from "../api/auth";
import { useState, useEffect } from "react";

// provides authenticated user

const AuthProvider = ({ children }) => {
  // initialize state for user as null
  const [user, setUser] = useState(null);
  // create state for loading
  // set it to true, this will be the case until /users/me check finishes
  const [isLoading, setIsLoading] = useState(true);

  // check the session once:
  useEffect(() => {
    let ignore = false;

    async function load() {
      // use try/catch/finally to catch errors from getCurrentUser and apiFetch
      try {
        const data = await getCurrentUser();
        if (!ignore) setUser(data);
      } catch (err) {
        if (!ignore) console.error(err);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    load(); // call load to load the user

    return () => {
      ignore = true;
    };
  }, []);

  async function login(credentials) {
    const loggedIn = await apiLogin(credentials);
    // set the user to logged in
    setUser(loggedIn);
  }

  async function register(newUser) {
    const registered = await apiRegister(newUser);
    // set user to registered
    setUser(registered);
  }

  async function logout() {
    await apiLogout();
    setUser(null); // there is no user
  }

  return (
    <AuthContext value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext>
  );
};

export default AuthProvider;
