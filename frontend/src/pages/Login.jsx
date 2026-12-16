import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkAuth, login } from '../api';
import {
  AuthFormSkeleton,
  Button,
  Email,
  Password,
  useToast,
} from '../components';
import AuthLayout from '../layouts/AuthLayout';
import { ROUTES } from '../routes/paths';

/**
 * Halaman Login VisitFlow menggunakan autentikasi sesi Laravel Fortify + Sanctum.
 */
export default function Login() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    checkAuth()
      .then((response) => {
        if (active && response.data?.authenticated) {
          navigate(ROUTES.DASHBOARD, { replace: true });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) {
          setCheckingAuth(false);
        }
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (generalError) {
      setGeneralError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setGeneralError('');

    try {
      await login(form);
      toast.success('Signed in successfully.');
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (error) {
      const responseData = error.response?.data;
      if (responseData?.errors) {
        setErrors({
          email: responseData.errors.email?.[0] || '',
          password: responseData.errors.password?.[0] || '',
        });
        toast.error('Invalid email or password.');
      } else {
        const msg =
          responseData?.message ||
          'Login failed. Please check your email and password.';
        setGeneralError(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <AuthLayout>
        <AuthFormSkeleton />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <header className="mb-8 text-center">
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-neutral-950">
            Visit <span className='bg-black text-white px-2'>Flow</span>
          </h1>
        </div>
        <p className="mt-1.5 text-sm text-neutral-500">
          Sign in to your account to continue
        </p>
      </header>

      {generalError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {generalError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Email
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
          disabled={loading}
        />

        <Password
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
          disabled={loading}
        />

        <Button
          type="submit"
          fullWidth
          loading={loading}
          className="mt-2"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
    </AuthLayout>
  );
}
