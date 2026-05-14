import { useEffect } from "react";

export default function CategoriesPage() {
  useEffect(() => {
    document.title = "Catégories - Plateforme de don d’objets";
  }, []);

  return (
    <section className="content-page" aria-labelledby="categories-title">
      <div className="page-heading">
        <p className="eyebrow">Catégories</p>
        <h1 id="categories-title">Gestion des catégories</h1>
        <p>
          Cette page permettra d’ajouter, modifier ou supprimer les catégories d’objets.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Formulaire et liste des catégories à venir.</p>
      </div>
    </section>
  );
}