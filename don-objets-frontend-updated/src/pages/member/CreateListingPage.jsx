import { useEffect } from "react";

export default function CreateListingPage() {
  useEffect(() => {
    document.title = "Publier une annonce - Plateforme de don d’objets";
  }, []);

  return (
    <section className="form-page" aria-labelledby="create-listing-title">
      <div className="page-heading">
        <p className="eyebrow">Annonce</p>
        <h1 id="create-listing-title">Publier une annonce</h1>
        <p>
          Cette page permettra au membre d’ajouter un objet à donner. L’annonce sera ensuite analysée par l’IA avant publication.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Formulaire à venir : titre, description, catégorie, état de l’objet, localisation et photos.</p>
      </div>
    </section>
  );
}