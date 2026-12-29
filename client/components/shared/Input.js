'use client';

// Shared input component with an optional label and hint.
export default function Input({ label, hint, id, className = '', ...props }) {
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <input id={id} className={['input', className].filter(Boolean).join(' ')} {...props} />
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}
