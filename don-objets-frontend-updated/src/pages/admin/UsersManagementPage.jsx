import { useEffect } from "react";

export default function UsersManagementPage() {
  useEffect(() => {
    document.title = "Gestion des utilisateurs - Plateforme de don d’objets";
  }, []);

  return (
    <section className="content-page" aria-labelledby="users-management-title">
      <div className="page-heading">
        <p className="eyebrow">Utilisateurs</p>
        <h1 id="users-management-title">Gestion des comptes utilisateurs</h1>
        <p>
          Cette page permettra de consulter les comptes, suspendre un compte ou réactiver un compte.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Tableau des utilisateurs à venir.</p>
      </div>
    </section>
  );
}