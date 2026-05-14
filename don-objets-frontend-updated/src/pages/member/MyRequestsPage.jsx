import { useEffect } from "react";

export default function MyRequestsPage() {
  useEffect(() => {
    document.title = "Mes demandes - Plateforme de don d’objets";
  }, []);

  return (
    <section className="content-page" aria-labelledby="my-requests-title">
      <div className="page-heading">
        <p className="eyebrow">Mes demandes</p>
        <h1 id="my-requests-title">Mes demandes d’objets</h1>
        <p>
          Cette page permettra au membre de suivre les demandes qu’il a envoyées.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Liste des demandes envoyées à venir.</p>
      </div>
    </section>
  );
}