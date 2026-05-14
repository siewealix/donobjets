import { useEffect } from "react";

export default function MessagesPage() {
  useEffect(() => {
    document.title = "Messages - Plateforme de don d’objets";
  }, []);

  return (
    <section className="content-page" aria-labelledby="messages-title">
      <div className="page-heading">
        <p className="eyebrow">Messagerie</p>
        <h1 id="messages-title">Messages</h1>
        <p>
          Cette page permettra aux membres d’échanger pour organiser la récupération d’un objet.
        </p>
      </div>

      <div className="placeholder-box">
        <p>Messagerie interne à venir.</p>
      </div>
    </section>
  );
}