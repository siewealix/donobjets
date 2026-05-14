import { useEffect } from "react";

export default function ReceivedRequestsPage() {
  useEffect(() => {
    document.title = "Demandes reçues - Plateforme de don d’objets";
  }, []);

  return (
    <section className="content-page" aria-labelledby="received-requests-title">
      <div className="page-heading">
        <p className="eyebrow">Demandes reçues</p>
        <h1 id="received-requests-title">Demandes reçues sur mes annonces</h1>
        <p>
          Cette page permettra d’accepter ou de refuser les demandes reçues.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Liste des demandes reçues à venir.</p>
      </div>
    </section>
  );
}