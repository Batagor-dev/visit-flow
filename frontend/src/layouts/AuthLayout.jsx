import { Card } from '../components';

/**
 * Layout halaman autentikasi (Login) dengan card terpusat dan aksen latar monokrom.
 */
export default function AuthLayout({ children }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 py-12 text-neutral-950">
      {/* Ambient dark corner glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-black/[0.10] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-24 h-60 w-60 rounded-full bg-black/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-black/[0.12] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-12 h-52 w-52 rounded-full bg-black/[0.05] blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md">
        <Card>{children}</Card>
      </div>
    </main>
  );
}
