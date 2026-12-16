import { useId, useState } from 'react';
import { LuEye, LuEyeOff } from 'react-icons/lu';

/**
 * Komponen input password dengan tombol toggle show/hide password.
 */
export default function Password({
  id,
  name = 'password',
  label = 'Password',
  value,
  onChange,
  placeholder = 'Enter your password',
  error = '',
  required = false,
  disabled = false,
  autoComplete = 'current-password',
  className = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="group relative">
        <input
          id={inputId}
          name={name}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className={`peer h-12 w-full rounded-2xl border bg-white pl-4 pr-11 text-sm text-neutral-950 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500 ${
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
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          disabled={disabled}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-400 transition hover:text-neutral-800 focus:outline-none disabled:cursor-not-allowed"
        >
          {showPassword ? (
            <LuEye className="h-5 w-5" aria-hidden="true" />
          ) : (
            <LuEyeOff className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
