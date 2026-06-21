import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { user } = await login(form.email, form.password);
      const redirectTo =
        location.state?.from ||
        (user.role === 'admin' ? '/admin' : user.role === 'professional' ? '/professional-dashboard' : '/dashboard');
      navigate(redirectTo);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl shadow-card p-8">
        <h1 className="text-2xl font-bold text-slate-800">Welcome back</h1>
        <p className="text-sm text-slate-500 mt-1">Log in to manage your bookings and profile</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-brand-200 focus:border-brand-500 outline-none text-sm"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-brand-200 focus:border-brand-500 outline-none text-sm"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            disabled={submitting}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="text-sm text-slate-500 mt-6 text-center">
          Don't have an account? <Link to="/register" className="text-brand-700 font-semibold">Sign up</Link>
        </p>

        <div className="mt-6 pt-5 border-t border-stone-100 text-xs text-slate-400">
          <p className="font-medium text-slate-500 mb-1">Demo accounts (password: password123)</p>
          <p>Admin — admin@proconnectnepal.com</p>
          <p>User — sita@example.com</p>
          <p>Professional — ramesh.doctor@example.com</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
