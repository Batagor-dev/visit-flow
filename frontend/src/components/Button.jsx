const VARIANT_CLASSES = {
  primary:
    'bg-neutral-950 text-white hover:bg-neutral-800 focus:ring-neutral-900/25 shadow-sm',
  secondary:
    'bg-white text-neutral-900 border border-neutral-300 hover:bg-neutral-100 focus:ring-neutral-400/30',
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/30 shadow-sm',
};

/**
 * Komponen tombol reusable dengan dukungan varian (primary, secondary, danger) dan state loading.
 */
export default function Button({
  type = 'button',
  variant = 'primary',
  fullWidth = false,
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
        fullWidth ? 'w-full' : ''
      } ${variantClass} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
