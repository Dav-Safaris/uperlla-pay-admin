import { Navigate, Outlet } from "react-router-dom";

import { paths } from "@/routes/paths";
import { useAppSelector } from "@/store/hooks";
import { selectIsAuthenticated } from "@/store/slices/auth.slice";

export function GuestRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  return isAuthenticated ? (
    <Navigate to={paths.overview} replace />
  ) : (
    <Outlet />
  );
}
