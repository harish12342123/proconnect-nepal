import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import SearchFilters from '../components/SearchFilters';
import ProfessionalCard from '../components/ProfessionalCard';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

const ProfessionalListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    district: searchParams.get('district') || '',
    minRating: searchParams.get('minRating') || 0,
    maxFees: searchParams.get('maxFees') || '',
    sortBy: searchParams.get('sortBy') || '',
  });
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProfessionals = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, page };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const { data } = await api.get('/professionals', { params });
      setProfessionals(data.professionals);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchProfessionals();
    // keep the URL in sync so search results are shareable/bookmarkable
    const cleaned = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    setSearchParams(cleaned, { replace: true });
  }, [filters, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = (newFilters) => {
    setPage(1);
    setFilters(newFilters);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-800">Find a professional</h1>
      <p className="text-slate-500 text-sm mt-1">All profiles shown here have been verified by our team</p>

      <div className="mt-6">
        <SearchFilters filters={filters} onChange={handleFilterChange} />
      </div>

      <div className="mt-8">
        {loading ? (
          <Spinner label="Finding the best matches for you..." />
        ) : professionals.length === 0 ? (
          <EmptyState
            icon="🤷"
            title="No professionals match your search"
            message="Try widening your filters — maybe a different district or a higher fee range."
          />
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-4">{professionals.length} professionals found</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {professionals.map((pro) => (
                <ProfessionalCard key={pro._id} pro={pro} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-2 text-sm rounded-lg border border-stone-300 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-2 text-sm rounded-lg border border-stone-300 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProfessionalListing;
