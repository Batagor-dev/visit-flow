import { useId } from 'react';

/**
 * Komponen input email dengan floating label dan tampilan pesan error validasi.
 */
export default function Email({
  id,
  name = 'email',
  label = 'Email',
  value,
  onChange,
  placeholder = 'name@company.com',
  error = '',
  required = false,
  disabled = false,
  autoComplete = 'email',
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="group relative">
        <input
          id={inputId}
          name={name}
          type="email"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className={`peer h-12 w-full rounded-2xl border bg-white px-4 text-sm text-neutral-950 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500 ${
            error
              ? 'border-red-500 focus:border-red-600 focus:ring-red-500/15'
              : 'border-neutral-300 focus:border-neutral-950 focus:ring-neutral-950/15'
          }`}
          {...props}
        />
        {label && (
          <label
            htmlFor={inputId}
            className={`pointer-events-none absolute -top-2.5 left-3 z-10 bg-white px-1.5 text-xs font-medium transition-colors ${
              error
                ? 'text-red-600'
                : 'text-neutral-600 peer-focus:text-neutral-950'
            }`}
          >
            {label}
            {required && <span className="ml-0.5 text-rose-500">*</span>}
          </label>
        )}
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
