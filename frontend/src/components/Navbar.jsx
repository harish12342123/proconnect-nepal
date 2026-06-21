import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashboardLink =
    user?.role === 'admin' ? '/admin' : user?.role === 'professional' ? '/professional-dashboard' : '/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-lg text-brand-800">
          <span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center text-sm">PN</span>
          ProConnect <span className="text-saffron-500">Nepal</span>
        </Link>

        <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <Link to="/professionals" className="hover:text-brand-700">Find Professionals</Link>
          <Link to="/about" className="hover:text-brand-700">About</Link>
          <Link to="/contact" className="hover:text-brand-700">Contact</Link>
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to={dashboardLink}
                className="text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                Hi, {user.fullName.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-semibold rounded-lg border border-stone-300 text-slate-600 hover:bg-stone-100"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-brand-700">
                Log in
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                Join Free
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
          </svg>
        </button>
      </nav>

      {menuOpen && (
        <div className="md:hidden border-t border-stone-200 px-4 py-3 space-y-2 bg-white">
          <Link onClick={() => setMenuOpen(false)} to="/professionals" className="block py-2 text-slate-700">Find Professionals</Link>
          <Link onClick={() => setMenuOpen(false)} to="/about" className="block py-2 text-slate-700">About</Link>
          <Link onClick={() => setMenuOpen(false)} to="/contact" className="block py-2 text-slate-700">Contact</Link>
          {user ? (
            <>
              <Link onClick={() => setMenuOpen(false)} to={dashboardLink} className="block py-2 font-semibold text-brand-700">
                My Dashboard
              </Link>
              <button onClick={handleLogout} className="block py-2 text-left w-full text-slate-700">Log out</button>
            </>
          ) : (
            <>
              <Link onClick={() => setMenuOpen(false)} to="/login" className="block py-2 text-slate-700">Log in</Link>
              <Link onClick={() => setMenuOpen(false)} to="/register" className="block py-2 font-semibold text-brand-700">Join Free</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
