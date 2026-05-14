import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loadingAuth } = useAuth();

  if (loadingAuth) {
    return (
      <section className="auth-loading" role="status" aria-live="polite">
        <p>Vérification de votre session...</p>
      </section>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}