import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RequireAuth = () => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <p>Loading...</p>;
  } else if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  } else {
    return <Outlet />;
  }
};

export default RequireAuth;
