import { useState } from 'react';
import { LuLogOut } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { logout } from '../api';
import { Button, Card } from '../components';
import { ROUTES } from '../routes/paths';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      navigate(ROUTES.LOGIN, { replace: true });
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white text-neutral-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-black/[0.08] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-black/[0.10] blur-3xl"
      />

      <header className="relative z-10 flex w-full items-center justify-between border-b border-neutral-200/80 bg-white/80 px-6 py-4 backdrop-blur-sm">
        <div className="text-xl font-bold tracking-tight text-neutral-950">
          Visit <span className="bg-black px-2 text-white">Flow</span>
        </div>

        <Button
          variant="secondary"
          onClick={handleLogout}
          loading={loggingOut}
          className="h-10 rounded-xl px-4"
        >
          <LuLogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </Button>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Card className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
              Hello World
            </h1>
          </Card>
        </div>
      </main>
    </div>
  );
}
