import { useEffect } from "react";
import DashboardCard from "../../components/DashboardCard";
import { useAuth } from "../../hooks/useAuth";

export default function AdminDashboardPage() {
  const { user } = useAuth();

  useEffect(() => {
    document.title = "Administration - Plateforme de don d’objets";
  }, []);

  return (
    <section className="dashboard-page" aria-labelledby="admin-title">
      <div className="page-heading">
        <p className="eyebrow">Administration</p>
        <h1 id="admin-title">Bienvenue {user?.prenom}</h1>
        <p>
          Gérez les annonces à réexaminer, les signalements, les comptes utilisateurs et les catégories.
        </p>
      </div>

      <div className="dashboard-grid">
        <DashboardCard
          title="Annonces à réexaminer"
          description="Contrôler les annonces rejetées ou signalées par l’IA."
          to="/admin/annonces-a-reexaminer"
        />

        <DashboardCard
          title="Signalements"
          description="Valider ou rejeter les signalements envoyés par les membres."
          to="/admin/signalements"
        />

        <DashboardCard
          title="Utilisateurs"
          description="Consulter les comptes, suspendre ou réactiver un utilisateur."
          to="/admin/utilisateurs"
        />

        <DashboardCard
          title="Catégories"
          description="Ajouter, modifier ou supprimer les catégories d’objets."
          to="/admin/categories"
        />
      </div>
    </section>
  );
}