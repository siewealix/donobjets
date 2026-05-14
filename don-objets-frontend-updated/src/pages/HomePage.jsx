import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  useEffect(() => {
    document.title = "Accueil - Plateforme de don d’objets";
  }, []);

  return (
    <section className="home-page" aria-labelledby="home-title">
      <div className="hero-grid">
        <div className="hero-content">
          <p className="eyebrow">Plateforme locale de réemploi</p>

          <h1 id="home-title">Donnez une seconde vie aux objets encore utiles.</h1>

          <p className="hero-text">
            Publiez vos objets gratuitement, trouvez ce dont vous avez besoin près de chez vous et échangez en toute sécurité avec les membres.
          </p>

          <div className="actions" aria-label="Actions principales">
            <Link className="button-link" to="/inscription">
              Créer un compte
            </Link>

            <Link className="button-link secondary" to="/connexion">
              Se connecter
            </Link>
          </div>

          <div className="trust-list" aria-label="Points forts de la plateforme">
            <span>Gratuit</span>
            <span>Local</span>
            <span>Modération IA</span>
            <span>Messagerie interne</span>
          </div>
        </div>

        <aside className="hero-card" aria-label="Aperçu des fonctionnalités">
          <div className="hero-card-header">
            <span className="status-dot" aria-hidden="true" />
            <span>Annonce vérifiée</span>
          </div>

          <div className="object-preview">
            <div className="object-icon" aria-hidden="true">
              ♻
            </div>
            <div>
              <h2>Chaise de bureau</h2>
              <p>Disponible à Douala, Bonamoussadi</p>
            </div>
          </div>

          <div className="preview-row">
            <span>État</span>
            <strong>Bon état</strong>
          </div>
          <div className="preview-row">
            <span>Catégorie</span>
            <strong>Meubles</strong>
          </div>
          <div className="preview-row">
            <span>Statut</span>
            <strong className="success-text">Publiée</strong>
          </div>
        </aside>
      </div>

      <div className="feature-grid" aria-label="Fonctionnalités principales">
        <article className="feature-card">
          <span className="feature-icon" aria-hidden="true">01</span>
          <h2>Publier une annonce</h2>
          <p>Le membre ajoute un objet, une description, une catégorie, une localisation et des photos.</p>
        </article>

        <article className="feature-card">
          <span className="feature-icon" aria-hidden="true">02</span>
          <h2>Demander un objet</h2>
          <p>Un membre intéressé envoie une demande et échange avec le donneur après acceptation.</p>
        </article>

        <article className="feature-card">
          <span className="feature-icon" aria-hidden="true">03</span>
          <h2>Sécuriser la plateforme</h2>
          <p>L’IA analyse les annonces et l’administrateur réexamine les contenus problématiques.</p>
        </article>
      </div>
    </section>
  );
}
