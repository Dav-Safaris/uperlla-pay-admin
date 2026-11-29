import { Navigate, Outlet, useLocation } from "react-router-dom";

import { paths } from "@/routes/paths";
import { useAppSelector } from "@/store/hooks";
import {
  selectIsAuthenticated,
  selectMustChangePassword,
} from "@/store/slices/auth.slice";

export function ProtectedRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const mustChangePassword = useAppSelector(selectMustChangePassword);
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to={paths.login} replace state={{ from: location }} />;
  }
  // A temporary password opens nothing but the screen that replaces it.
  if (mustChangePassword && location.pathname !== paths.changePassword) {
    return <Navigate to={paths.changePassword} replace />;
  }
  return <Outlet />;
}
