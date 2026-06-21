import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', password: '', role: 'user', district: '', city: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password should be at least 6 characters');
      return;
    }

    setSubmitting(true);
    try {
      const { user } = await register(form);
      navigate(user.role === 'professional' ? '/professional-dashboard' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create your account, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white border border-stone-200 rounded-2xl shadow-card p-8">
        <h1 className="text-2xl font-bold text-slate-800">Create your account</h1>
        <p className="text-sm text-slate-500 mt-1">Join ProConnect Nepal in less than a minute</p>

        {/* role toggle */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setForm({ ...form, role: 'user' })}
            className={`py-3 rounded-xl border text-sm font-semibold ${
              form.role === 'user' ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-stone-300 text-slate-500'
            }`}
          >
            🙋 I need a service
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, role: 'professional' })}
            className={`py-3 rounded-xl border text-sm font-semibold ${
              form.role === 'professional' ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-stone-300 text-slate-500'
            }`}
          >
            💼 I offer a service
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Full name</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-brand-200 outline-none text-sm"
              placeholder="Ram Bahadur Shrestha"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-brand-200 outline-none text-sm"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Phone</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-brand-200 outline-none text-sm"
                placeholder="98XXXXXXXX"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">District</label>
              <input
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-brand-200 outline-none text-sm"
                placeholder="Kathmandu"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">City / Area</label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-brand-200 outline-none text-sm"
                placeholder="Baneshwor"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 focus:ring-2 focus:ring-brand-200 outline-none text-sm"
              placeholder="At least 6 characters"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            disabled={submitting}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-slate-500 mt-6 text-center">
          Already have an account? <Link to="/login" className="text-brand-700 font-semibold">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
