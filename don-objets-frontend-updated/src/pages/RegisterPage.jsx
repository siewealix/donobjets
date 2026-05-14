import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
//import { registerUser } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";
import { useFocusOnMount } from "../hooks/useFocusOnMount";
import { useRealtimeValidation } from "../hooks/useRealtimeValidation";
import { passwordRules, validateRegisterForm } from "../utils/validators";

export default function RegisterPage() {
  const navigate = useNavigate();
  const firstFieldRef = useRef(null);
  const alertRef = useRef(null);
  const { register } = useAuth();

  useFocusOnMount(firstFieldRef);

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
    ville: "",
    password: "",
    confirmPassword: "",
    privacyAccepted: false
  });

  const validateForm = useCallback(validateRegisterForm, []);

  const { errors, markAsTouched, validateOnSubmit } = useRealtimeValidation(
    form,
    validateForm
  );

  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordChecklist = {
    minLength: passwordRules.minLength.test(form.password),
    uppercase: passwordRules.uppercase.test(form.password),
    lowercase: passwordRules.lowercase.test(form.password),
    digit: passwordRules.digit.test(form.password),
    special: passwordRules.special.test(form.password),
    match: form.password.length > 0 && form.password === form.confirmPassword
  };

  useEffect(() => {
    document.title = "Inscription - Plateforme de don d’objets";
  }, []);

  useEffect(() => {
    if (serverError && alertRef.current) {
      alertRef.current.focus();
    }
  }, [serverError]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const result = validateOnSubmit();

    if (!result.isValid) {
      const firstErrorField = Object.keys(result.errors)[0];
      const firstErrorElement = document.querySelector(`[name="${firstErrorField}"]`);

      if (firstErrorElement) {
        firstErrorElement.focus();
      }

      return;
    }

    setLoading(true);

    try {
       /* await registerUser({
        prenom: form.prenom.trim(),
        nom: form.nom.trim(),
        email: form.email.trim(),
        telephone: form.telephone.trim() || null,
        ville: form.ville.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword
      }); */

      await register({
      prenom: form.prenom.trim(),
      nom: form.nom.trim(),
      email: form.email.trim(),
      telephone: form.telephone.trim() || null,
      ville: form.ville.trim(),
      password: form.password,
      confirmPassword: form.confirmPassword 
    });

      navigate("/connexion", {
        state: {
          message: "Votre compte a été créé. Vous pouvez maintenant vous connecter."
        }
      });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page" aria-labelledby="page-title">
      <div className="auth-shell">
        <aside className="auth-visual" aria-label="Présentation de l’inscription">
          <p className="eyebrow">Nouveau membre</p>
          <h2>Créez votre espace pour donner et recevoir autrement</h2>
          <p>
            Un compte vous permet de publier vos objets, demander un don, échanger avec les membres et contribuer à une plateforme plus fiable.
          </p>

          <div className="visual-stack" aria-hidden="true">
            <div className="mini-card active-mini-card">
              <span>Étape 1</span>
              <strong>Créer le compte</strong>
            </div>
            <div className="mini-card">
              <span>Étape 2</span>
              <strong>Publier ou demander</strong>
            </div>
            <div className="mini-card">
              <span>Étape 3</span>
              <strong>Échanger en sécurité</strong>
            </div>
          </div>
        </aside>

        <div className="auth-card elevated-card">
          <div className="form-header">
            <p className="eyebrow">Inscription</p>
            <h1 id="page-title">Créer un compte membre</h1>
            <p className="page-intro">
              Remplissez les informations nécessaires pour accéder aux services de la plateforme.
            </p>
            <p className="required-info">
              Les champs marqués par un astérisque sont obligatoires.
            </p>
          </div>

          {serverError && (
            <div ref={alertRef} className="alert alert-error" role="alert" tabIndex="-1">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="two-columns">
              <FormField
                ref={firstFieldRef}
                id="prenom"
                name="prenom"
                label="Prénom"
                value={form.prenom}
                onChange={updateField}
                onBlur={markAsTouched}
                required
                error={errors.prenom}
                autoComplete="given-name"
              />

              <FormField
                id="nom"
                name="nom"
                label="Nom"
                value={form.nom}
                onChange={updateField}
                onBlur={markAsTouched}
                required
                error={errors.nom}
                autoComplete="family-name"
              />
            </div>

            <FormField
              id="email"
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

            <div className="two-columns">
              <FormField
                id="telephone"
                name="telephone"
                label="Téléphone"
                type="tel"
                value={form.telephone}
                onChange={updateField}
                onBlur={markAsTouched}
                hint="Facultatif."
                autoComplete="tel"
              />

              <FormField
                id="ville"
                name="ville"
                label="Ville"
                value={form.ville}
                onChange={updateField}
                onBlur={markAsTouched}
                required
                error={errors.ville}
                hint="Pour proposer des dons proches."
                autoComplete="address-level2"
              />
            </div>

            <FormField
              id="password"
              name="password"
              label="Mot de passe"
              type="password"
              value={form.password}
              onChange={updateField}
              onBlur={markAsTouched}
              required
              error={errors.password}
              hint="Le mot de passe doit respecter toutes les règles ci-dessous."
              autoComplete="new-password"
            />

            <div className="password-rules" aria-live="polite">
              <p className="password-rules-title">Règles du mot de passe :</p>

              <ul>
                <li className={passwordChecklist.minLength ? "valid-rule" : "invalid-rule"}>
                  Au moins 12 caractères
                </li>
                <li className={passwordChecklist.uppercase ? "valid-rule" : "invalid-rule"}>
                  Au moins une majuscule
                </li>
                <li className={passwordChecklist.lowercase ? "valid-rule" : "invalid-rule"}>
                  Au moins une minuscule
                </li>
                <li className={passwordChecklist.digit ? "valid-rule" : "invalid-rule"}>
                  Au moins un chiffre
                </li>
                <li className={passwordChecklist.special ? "valid-rule" : "invalid-rule"}>
                  Au moins un caractère spécial
                </li>
              </ul>
            </div>

            <FormField
              id="confirmPassword"
              name="confirmPassword"
              label="Confirmer le mot de passe"
              type="password"
              value={form.confirmPassword}
              onChange={updateField}
              onBlur={markAsTouched}
              required
              error={errors.confirmPassword}
              autoComplete="new-password"
            />

            {form.confirmPassword && (
              <p
                className={
                  passwordChecklist.match
                    ? "password-match valid-rule"
                    : "password-match invalid-rule"
                }
                aria-live="polite"
              >
                {passwordChecklist.match
                  ? "Les mots de passe correspondent."
                  : "Les mots de passe ne correspondent pas."}
              </p>
            )}

            <div className="checkbox-panel">
              <div className="checkbox-group">
                <input
                  id="privacyAccepted"
                  name="privacyAccepted"
                  type="checkbox"
                  checked={form.privacyAccepted}
                  onChange={updateField}
                  onBlur={markAsTouched}
                  required
                  aria-invalid={errors.privacyAccepted ? "true" : "false"}
                  aria-describedby={
                    errors.privacyAccepted ? "privacyAccepted-error" : "privacy-info"
                  }
                />

                <label htmlFor="privacyAccepted">
                  J’ai lu l’information sur l’utilisation de mes données personnelles.
                </label>
              </div>

              <p id="privacy-info" className="privacy-note">
                Vos données servent à créer votre compte, sécuriser l’accès et permettre les échanges liés aux dons.
              </p>

              {errors.privacyAccepted && (
                <p id="privacyAccepted-error" className="form-error">
                  {errors.privacyAccepted}
                </p>
              )}
            </div>

            <button type="submit" disabled={loading} className="full-button">
              {loading ? "Création du compte..." : "Créer mon compte"}
            </button>
          </form>

          <p className="auth-switch">
            Vous avez déjà un compte ? <Link to="/connexion">Se connecter</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
