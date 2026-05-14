import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function RoleProtectedRoute({ children, roles }) {
  const { isAuthenticated, loadingAuth, hasAnyRole } = useAuth();
  const location = useLocation();

  if (loadingAuth) {
    return (
      <section className="auth-loading" role="status" aria-live="polite">
        <p>Vérification de votre session...</p>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/connexion"
        replace
        state={{
          from: location.pathname,
          message: "Veuillez vous connecter pour accéder à cette page."
        }}
      />
    );
  }

  if (!hasAnyRole(roles)) {
    return <Navigate to="/acces-refuse" replace />;
  }

  return children;
}