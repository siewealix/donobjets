import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loadingAuth } = useAuth();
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

  return children;
}