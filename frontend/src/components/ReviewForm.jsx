import { useState } from 'react';
import api from '../services/api';

const ReviewForm = ({ bookingId, onDone }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/reviews', { bookingId, rating, comment });
      onDone();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit your review, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-stone-50 rounded-xl p-4 mt-3 border border-stone-200">
      <p className="text-sm font-medium text-slate-700 mb-2">How was your experience?</p>
      <div className="flex gap-1 text-2xl mb-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() => setRating(n)}
            className={n <= rating ? 'text-saffron-500' : 'text-stone-300'}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        rows={2}
        placeholder="Share a quick note about your visit (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="w-full text-sm rounded-lg border border-stone-300 p-2 focus:ring-2 focus:ring-brand-200 outline-none"
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      <button
        disabled={submitting}
        className="mt-2 text-sm font-semibold bg-brand-600 text-white px-4 py-1.5 rounded-lg hover:bg-brand-700 disabled:opacity-60"
      >
        {submitting ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  );
};

export default ReviewForm;
