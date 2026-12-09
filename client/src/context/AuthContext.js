// Context file to let any component read the user

import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  // check if context is null and if it is throw an error
  if (context === null) {
    throw new Error("useAuth must be read inside AuthProvider");
  }
  return context;
};
