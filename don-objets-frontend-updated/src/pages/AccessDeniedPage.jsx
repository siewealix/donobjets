import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function AccessDeniedPage() {
  useEffect(() => {
    document.title = "Accès refusé - Plateforme de don d’objets";
  }, []);

  return (
    <section className="home-page" aria-labelledby="access-denied-title">
      <h1 id="access-denied-title">Accès refusé</h1>

      <p>
        Vous n’avez pas les droits nécessaires pour accéder à cette page.
      </p>

      <Link className="button-link" to="/">
        Retour à l’accueil
      </Link>
    </section>
  );
}