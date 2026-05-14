import { useEffect } from "react";

export default function ReportsPage() {
  useEffect(() => {
    document.title = "Signalements - Plateforme de don d’objets";
  }, []);

  return (
    <section className="content-page" aria-labelledby="reports-title">
      <div className="page-heading">
        <p className="eyebrow">Signalements</p>
        <h1 id="reports-title">Gestion des signalements</h1>
        <p>
          Cette page permettra à l’administrateur de consulter, valider ou rejeter les signalements.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Signalements d’annonces et d’utilisateurs à venir.</p>
      </div>
    </section>
  );
}