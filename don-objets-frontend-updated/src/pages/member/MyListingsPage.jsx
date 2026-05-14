import { useEffect } from "react";

export default function MyListingsPage() {
  useEffect(() => {
    document.title = "Mes annonces - Plateforme de don d’objets";
  }, []);

  return (
    <section className="content-page" aria-labelledby="my-listings-title">
      <div className="page-heading">
        <p className="eyebrow">Mes annonces</p>
        <h1 id="my-listings-title">Mes annonces publiées</h1>
        <p>
          Cette page affichera les annonces du membre avec leur statut : en attente, publiée, rejetée, retirée ou donnée.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Liste des annonces à venir.</p>
      </div>
    </section>
  );
}