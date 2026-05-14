export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const passwordRules = {
  minLength: /^.{12,}$/,
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  digit: /\d/,
  special: /[^A-Za-z0-9]/
};

export function validateRegisterForm(form) {
  const errors = {};

  if (!form.prenom.trim()) {
    errors.prenom = "Le prénom est obligatoire.";
  }

  if (!form.nom.trim()) {
    errors.nom = "Le nom est obligatoire.";
  }

  if (!form.email.trim()) {
    errors.email = "L’adresse e-mail est obligatoire.";
  } else if (!emailRegex.test(form.email.trim())) {
    errors.email = "L’adresse e-mail n’est pas valide.";
  }

  if (!form.ville.trim()) {
    errors.ville = "La ville est obligatoire.";
  }

  if (!form.password) {
    errors.password = "Le mot de passe est obligatoire.";
  } else if (!passwordRules.minLength.test(form.password)) {
    errors.password = "Le mot de passe doit contenir au moins 12 caractères.";
  } else if (!passwordRules.uppercase.test(form.password)) {
    errors.password = "Le mot de passe doit contenir au moins une majuscule.";
  } else if (!passwordRules.lowercase.test(form.password)) {
    errors.password = "Le mot de passe doit contenir au moins une minuscule.";
  } else if (!passwordRules.digit.test(form.password)) {
    errors.password = "Le mot de passe doit contenir au moins un chiffre.";
  } else if (!passwordRules.special.test(form.password)) {
    errors.password = "Le mot de passe doit contenir au moins un caractère spécial.";
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = "La confirmation du mot de passe est obligatoire.";
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = "Les deux mots de passe ne correspondent pas.";
  }

  if (!form.privacyAccepted) {
    errors.privacyAccepted =
      "Vous devez confirmer avoir lu l’information sur les données personnelles.";
  }

  return errors;
}

export function validateLoginForm(form) {
  const errors = {};

  if (!form.email.trim()) {
    errors.email = "L’adresse e-mail est obligatoire.";
  } else if (!emailRegex.test(form.email.trim())) {
    errors.email = "L’adresse e-mail n’est pas valide.";
  }

  if (!form.password) {
    errors.password = "Le mot de passe est obligatoire.";
  }

  return errors;
}
