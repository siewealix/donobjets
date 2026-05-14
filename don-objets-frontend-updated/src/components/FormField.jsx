import { forwardRef } from "react";

const FormField = forwardRef(function FormField(
  {
    id,
    label,
    type = "text",
    value,
    onChange,
    onBlur,
    required = false,
    error,
    hint,
    autoComplete,
    name
  },
  ref
) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="form-group">
      <label htmlFor={id}>
        {label} {required && <span aria-hidden="true">*</span>}
      </label>

      {hint && (
        <p id={hintId} className="form-hint">
          {hint}
        </p>
      )}

      <input
        ref={ref}
        id={id}
        name={name || id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        required={required}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={describedBy}
        autoComplete={autoComplete}
      />

      {error && (
        <p id={errorId} className="form-error">
          {error}
        </p>
      )}
    </div>
  );
});

export default FormField;
