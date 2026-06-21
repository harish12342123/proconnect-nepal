import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../services/api';

const categoryEmoji = {
  doctor: '🩺', lawyer: '⚖️', 'civil-engineer': '🏗️', tutor: '📚',
  'it-expert': '💻', electrician: '🔌', plumber: '🔧', accountant: '🧮',
};

const Landing = () => {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/professionals?q=${encodeURIComponent(search)}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-50 to-stone-50 border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">
          <span className="inline-block bg-white border border-stone-200 text-xs font-medium text-brand-700 px-3 py-1 rounded-full mb-5 shadow-sm">
            🇳🇵 Trusted by people across Nepal
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-800 leading-tight">
            Find a professional you can <span className="text-brand-600">actually trust</span>
          </h1>
          <p className="text-slate-500 mt-4 text-base sm:text-lg max-w-2xl mx-auto">
            Doctors, lawyers, engineers, tutors and more — every profile on ProConnect Nepal is
            checked and verified before they can take a single booking.
          </p>

          <form onSubmit={handleSearch} className="mt-8 max-w-xl mx-auto flex gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Try 'dentist in Pokhara' or 'civil engineer'"
              className="flex-1 px-4 py-3 rounded-xl border border-stone-300 shadow-sm focus:ring-2 focus:ring-brand-200 focus:border-brand-500 outline-none text-sm"
            />
            <button className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors">
              Search
            </button>
          </form>

          <div className="flex items-center justify-center gap-8 mt-10 text-sm text-slate-500">
            <div><span className="text-xl font-bold text-slate-800">500+</span><br />Verified professionals</div>
            <div><span className="text-xl font-bold text-slate-800">8</span><br />Service categories</div>
            <div><span className="text-xl font-bold text-slate-800">12k+</span><br />Bookings made</div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <h2 className="text-2xl font-bold text-slate-800 text-center">Browse by category</h2>
        <p className="text-slate-500 text-center mt-1 text-sm">Whatever you need help with, there's a verified pro for it</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
          {categories.length === 0
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-28 rounded-2xl bg-stone-100 animate-pulse" />
              ))
            : categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/professionals?category=${cat._id}`}
                  className="bg-white border border-stone-200 rounded-2xl p-5 text-center hover:shadow-card hover:border-brand-200 transition-all"
                >
                  <div className="text-3xl mb-2">{categoryEmoji[cat.slug] || '🧑‍💼'}</div>
                  <p className="font-semibold text-sm text-slate-700">{cat.name}</p>
                </Link>
              ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-stone-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 grid sm:grid-cols-3 gap-8">
          {[
            { step: 'Search', text: 'Filter by category, location, price or rating to find the right fit.', icon: '🔎' },
            { step: 'Book', text: 'Pick a time slot that works for you and send a booking request.', icon: '📅' },
            { step: 'Get help', text: 'Meet your professional, get the service done, and leave a review.', icon: '✅' },
          ].map((s) => (
            <div key={s.step} className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-brand-50 flex items-center justify-center text-2xl mb-3">
                {s.icon}
              </div>
              <h3 className="font-semibold text-slate-800">{s.step}</h3>
              <p className="text-sm text-slate-500 mt-1">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA for professionals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-brand-800 rounded-3xl px-6 sm:px-12 py-12 text-center text-white">
          <h2 className="text-2xl sm:text-3xl font-bold">Are you a professional?</h2>
          <p className="text-brand-100 mt-2 max-w-xl mx-auto text-sm sm:text-base">
            Create a free profile, get verified, and start receiving booking requests from clients near you.
          </p>
          <Link
            to="/register"
            className="inline-block mt-6 bg-saffron-500 hover:bg-saffron-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            List your services
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
