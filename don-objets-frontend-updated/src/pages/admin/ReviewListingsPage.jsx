import { useEffect } from "react";

export default function ReviewListingsPage() {
  useEffect(() => {
    document.title = "Annonces à réexaminer - Plateforme de don d’objets";
  }, []);

  return (
    <section className="content-page" aria-labelledby="review-listings-title">
      <div className="page-heading">
        <p className="eyebrow">Modération IA</p>
        <h1 id="review-listings-title">Annonces à réexaminer</h1>
        <p>
          Cette page affichera les annonces rejetées ou considérées comme douteuses par l’IA.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Actions à venir : approuver une annonce ou rejeter une annonce.</p>
      </div>
    </section>
  );
}