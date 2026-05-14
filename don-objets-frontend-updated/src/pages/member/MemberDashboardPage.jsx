import { useEffect } from "react";
import DashboardCard from "../../components/DashboardCard";
import { useAuth } from "../../hooks/useAuth";

export default function MemberDashboardPage() {
  const { user } = useAuth();

  useEffect(() => {
    document.title = "Espace membre - Plateforme de don d’objets";
  }, []);

  return (
    <section className="dashboard-page" aria-labelledby="member-title">
      <div className="page-heading">
        <p className="eyebrow">Espace membre</p>
        <h1 id="member-title">Bienvenue {user?.prenom}</h1>
        <p>
          Gérez vos annonces, vos demandes, vos échanges et vos signalements depuis cet espace.
        </p>
      </div>

      <div className="dashboard-grid">
        <DashboardCard
          title="Publier une annonce"
          description="Ajouter un objet à donner avec ses informations et ses photos."
          to="/annonces/nouvelle"
        />

        <DashboardCard
          title="Mes annonces"
          description="Consulter, modifier ou retirer les annonces que vous avez publiées."
          to="/mes-annonces"
        />

        <DashboardCard
          title="Mes demandes"
          description="Suivre les objets que vous avez demandés."
          to="/mes-demandes"
        />

        <DashboardCard
          title="Demandes reçues"
          description="Accepter ou refuser les demandes reçues sur vos annonces."
          to="/demandes-recues"
        />

        <DashboardCard
          title="Messages"
          description="Échanger avec les autres membres après une demande."
          to="/messages"
        />
      </div>
    </section>
  );
}