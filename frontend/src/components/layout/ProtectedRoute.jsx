import { Navigate, Outlet } from "react-router-dom";
import { useAuth, getRoleHomePath } from "@/context/AuthContext";

export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F6F7] dark:bg-[#111113]">
        <div className="flex items-center gap-2.5 text-sm text-[#616161] dark:text-[#A1A1AA]">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#1A1A1A] border-t-transparent dark:border-white dark:border-t-transparent" />
          Loading workspace...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getRoleHomePath(user?.role)} replace />;
  }

  return <Outlet />;
}
