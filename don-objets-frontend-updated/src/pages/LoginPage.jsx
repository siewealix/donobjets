import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";
import { useFocusOnMount } from "../hooks/useFocusOnMount";
import { useRealtimeValidation } from "../hooks/useRealtimeValidation";
import { validateLoginForm } from "../utils/validators";

function formatDateTime(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString("fr-FR", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const firstFieldRef = useRef(null);
  const alertRef = useRef(null);

  useFocusOnMount(firstFieldRef);

  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const validateForm = useCallback(validateLoginForm, []);

  const { errors, markAsTouched, validateOnSubmit } = useRealtimeValidation(
    form,
    validateForm
  );

  const [serverError, setServerError] = useState("");
  const [serverMessage, setServerMessage] = useState(
    location.state?.message || ""
  );
  const [remainingAttempts, setRemainingAttempts] = useState(null);
  const [lockedUntil, setLockedUntil] = useState(null);
  const [loading, setLoading] = useState(false);

  const lockedUntilLabel = formatDateTime(lockedUntil);

  useEffect(() => {
    document.title = "Connexion - Plateforme de don d’objets";
  }, []);

  useEffect(() => {
    if (location.state?.message) {
      setServerMessage(location.state.message);
    }
  }, [location.state]);

  useEffect(() => {
    if ((serverError || serverMessage) && alertRef.current) {
      alertRef.current.focus();
    }
  }, [serverError, serverMessage]);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value
    }));

    setServerError("");
    setServerMessage("");
    setRemainingAttempts(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setServerError("");
    setServerMessage("");
    setRemainingAttempts(null);
    setLockedUntil(null);

    const result = validateOnSubmit();

    if (!result.isValid) {
      const firstErrorField = Object.keys(result.errors)[0];
      const firstErrorElement = document.querySelector(
        `[name="${firstErrorField}"]`
      );

      if (firstErrorElement) {
        firstErrorElement.focus();
      }

      return;
    }

    setLoading(true);

    try {
      await login({
        email: form.email.trim(),
        password: form.password
      });

      navigate("/");
    } catch (error) {
      if (error.status === 429) {
        setServerError(error.message);
        setLockedUntil(error.data?.lockedUntil || null);
        return;
      }

      if (error.status === 401) {
        setServerError(error.message);
        setRemainingAttempts(
          typeof error.data?.remainingAttempts === "number"
            ? error.data.remainingAttempts
            : null
        );
        return;
      }

      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page" aria-labelledby="page-title">
      <div className="auth-card">
        <h1 id="page-title">Connexion</h1>

        <p className="page-intro">
          Connectez-vous pour publier une annonce, demander un objet ou accéder à votre espace membre.
        </p>

        <p className="required-info">
          Les champs marqués par un astérisque sont obligatoires.
        </p>

        {serverMessage && (
          <div
            ref={alertRef}
            className="alert alert-success"
            role="status"
            tabIndex="-1"
          >
            {serverMessage}
          </div>
        )}

        {serverError && (
          <div
            ref={alertRef}
            className="alert alert-error"
            role="alert"
            tabIndex="-1"
          >
            <p>{serverError}</p>

            {typeof remainingAttempts === "number" && remainingAttempts > 0 && (
              <p>
                Tentatives restantes : <strong>{remainingAttempts}</strong>
              </p>
            )}

            {typeof remainingAttempts === "number" && remainingAttempts === 0 && (
              <p>
                Vous avez atteint le nombre maximum de tentatives autorisées.
              </p>
            )}

            {lockedUntil && (
              <p>
                Votre adresse IP est temporairement bloquée jusqu’à{" "}
                <strong>{lockedUntilLabel}</strong>.
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            ref={firstFieldRef}
            id="login-email"
            name="email"
            label="Adresse e-mail"
            type="email"
            value={form.email}
            onChange={updateField}
            onBlur={markAsTouched}
            required
            error={errors.email}
            autoComplete="email"
          />

          <FormField
            id="login-password"
            name="password"
            label="Mot de passe"
            type="password"
            value={form.password}
            onChange={updateField}
            onBlur={markAsTouched}
            required
            error={errors.password}
            autoComplete="current-password"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Connexion en cours..." : "Se connecter"}
          </button>
        </form>

        <p className="auth-switch">
          Vous n’avez pas encore de compte ?{" "}
          <Link to="/inscription">Créer un compte</Link>
        </p>
      </div>
    </section>
  );
}