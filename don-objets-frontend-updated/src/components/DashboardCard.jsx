import { Link } from "react-router-dom";

export default function DashboardCard({ title, description, to }) {
  return (
    <article className="dashboard-card">
      <h2>{title}</h2>
      <p>{description}</p>
      <Link className="dashboard-card-link" to={to}>
        Ouvrir
      </Link>
    </article>
  );
}