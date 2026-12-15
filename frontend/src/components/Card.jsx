export default function Card({ className = '', children }) {
  return (
    <div
      className={`w-full rounded-3xl border border-neutral-200/90 bg-white/95 px-7 py-10 shadow-xl shadow-black/[0.05] backdrop-blur-sm sm:px-9 sm:py-12 ${className}`}
    >
      {children}
    </div>
  );
}
