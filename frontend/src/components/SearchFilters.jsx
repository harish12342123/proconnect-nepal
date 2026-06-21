import { useState, useEffect } from 'react';
import api from '../services/api';

const districts = [
  'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Chitwan', 'Morang',
  'Rupandehi', 'Kaski', 'Jhapa', 'Sunsari', 'Kailali', 'Banke',
];

const SearchFilters = ({ filters, onChange }) => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-card p-4 sm:p-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="text"
          placeholder="Search by name, skill..."
          value={filters.q}
          onChange={(e) => update('q', e.target.value)}
          className="lg:col-span-2 px-3 py-2.5 rounded-lg border border-stone-300 text-sm focus:ring-2 focus:ring-brand-200 focus:border-brand-500 outline-none"
        />

        <select
          value={filters.category}
          onChange={(e) => update('category', e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-stone-300 text-sm bg-white"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <select
          value={filters.district}
          onChange={(e) => update('district', e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-stone-300 text-sm bg-white"
        >
          <option value="">All districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          value={filters.sortBy}
          onChange={(e) => update('sortBy', e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-stone-300 text-sm bg-white"
        >
          <option value="">Sort: Newest first</option>
          <option value="rating">Highest rated</option>
          <option value="fees_low">Fees: Low to high</option>
          <option value="fees_high">Fees: High to low</option>
          <option value="experience">Most experienced</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-3">
        <label className="text-xs text-slate-500">Min rating:</label>
        {[0, 3, 4, 4.5].map((r) => (
          <button
            key={r}
            onClick={() => update('minRating', r)}
            className={`text-xs px-3 py-1 rounded-full border ${
              Number(filters.minRating) === r
                ? 'bg-brand-600 text-white border-brand-600'
                : 'border-stone-300 text-slate-600 hover:bg-stone-50'
            }`}
          >
            {r === 0 ? 'Any' : `${r}+`}
          </button>
        ))}

        <label className="text-xs text-slate-500 ml-3">Max fee (Rs):</label>
        <input
          type="number"
          placeholder="e.g. 1000"
          value={filters.maxFees}
          onChange={(e) => update('maxFees', e.target.value)}
          className="w-28 px-3 py-1 rounded-lg border border-stone-300 text-xs"
        />
      </div>
    </div>
  );
};

export default SearchFilters;
