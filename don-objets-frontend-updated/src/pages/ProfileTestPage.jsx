import { useEffect, useState } from "react";
import { useApiClient } from "../hooks/useApiClient";

export default function ProfileTestPage() {
  const { request } = useApiClient();

  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Test profil - Plateforme de don d’objets";
  }, []);

  async function loadProfile() {
    setLoading(true);
    setMessage("");

    try {
      const data = await request("/auth/me");
      setUser(data);
      setMessage("Profil récupéré avec succès.");
    } catch (error) {
      setMessage(error.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="home-page" aria-labelledby="profile-test-title">
      <h1 id="profile-test-title">Test de route protégée</h1>

      <p>
        Cette page permet de vérifier que l’access token fonctionne et que le refresh automatique se déclenche si nécessaire.
      </p>

      <button type="button" onClick={loadProfile} disabled={loading}>
        {loading ? "Chargement..." : "Tester /api/auth/me"}
      </button>

      {message && (
        <p className="test-message" role="status">
          {message}
        </p>
      )}

      {user && (
        <div className="profile-box">
          <h2>Utilisateur connecté</h2>

          <p>
            <strong>Nom :</strong> {user.nom}
          </p>

          <p>
            <strong>Prénom :</strong> {user.prenom}
          </p>

          <p>
            <strong>Email :</strong> {user.email}
          </p>

          <p>
            <strong>Ville :</strong> {user.ville}
          </p>

          <p>
            <strong>Statut :</strong> {user.statutCompte}
          </p>

          <p>
            <strong>Rôles :</strong> {user.roles?.join(", ")}
          </p>
        </div>
      )}
    </section>
  );
}