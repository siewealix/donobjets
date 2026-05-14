import { useEffect, useState } from "react";

export function useRealtimeValidation(form, validateForm) {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const validationErrors = validateForm(form);
    const visibleErrors = {};

    Object.keys(validationErrors).forEach((field) => {
      const value = form[field];
      const hasValue =
        typeof value === "string"
          ? value.length > 0
          : typeof value === "boolean"
          ? value === true
          : value !== null && value !== undefined;

      if (touched[field] || submitted || hasValue) {
        visibleErrors[field] = validationErrors[field];
      }
    });

    setErrors(visibleErrors);
  }, [form, touched, submitted, validateForm]);

  function markAsTouched(event) {
    const { name } = event.target;

    setTouched((current) => ({
      ...current,
      [name]: true
    }));
  }

  function validateOnSubmit() {
    setSubmitted(true);

    const validationErrors = validateForm(form);

    const allTouched = Object.keys(form).reduce((acc, field) => {
      acc[field] = true;
      return acc;
    }, {});

    setTouched(allTouched);
    setErrors(validationErrors);

    return {
      isValid: Object.keys(validationErrors).length === 0,
      errors: validationErrors
    };
  }

  return {
    errors,
    touched,
    markAsTouched,
    validateOnSubmit
  };
}
