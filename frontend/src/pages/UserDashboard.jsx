import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getFileUrl } from '../services/api';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import StarRating from '../components/StarRating';
import ReviewForm from '../components/ReviewForm';
import { useAuth } from '../context/AuthContext';

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  accepted: 'bg-brand-50 text-brand-700 border-brand-200',
  rejected: 'bg-red-50 text-red-600 border-red-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-stone-100 text-stone-500 border-stone-200',
};

const UserDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);
  const [reviewedIds, setReviewedIds] = useState([]);

  const loadBookings = async () => {
    setLoading(true);
    const { data } = await api.get('/bookings/my');
    setBookings(data.bookings);
    setLoading(false);
  };

  useEffect(() => { loadBookings(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking request?')) return;
    await api.patch(`/bookings/${id}/cancel`);
    loadBookings();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-800">Hi {user.fullName.split(' ')[0]}, here's your activity</h1>
      <p className="text-slate-500 text-sm mt-1">Track your appointments and leave feedback once they're done</p>

      <div className="mt-6">
        {loading ? (
          <Spinner label="Loading your bookings..." />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon="📭"
            title="You haven't booked anyone yet"
            message="Browse our verified professionals and book your first appointment."
            action={
              <Link to="/professionals" className="text-sm font-semibold bg-brand-600 text-white px-4 py-2 rounded-lg">
                Find a professional
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b._id} className="bg-white border border-stone-200 rounded-xl p-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex gap-3">
                    {b.professional?.user?.profilePhoto ? (
                      <img src={getFileUrl(b.professional.user.profilePhoto)} className="w-12 h-12 rounded-lg object-cover" alt="" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center font-bold">
                        {b.professional?.user?.fullName?.charAt(0) || '?'}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-slate-800">{b.professional?.user?.fullName || 'Professional'}</p>
                      <p className="text-xs text-slate-500">{b.professional?.category?.name}</p>
                      <p className="text-sm text-slate-600 mt-1">
                        {new Date(b.date).toLocaleDateString()} · {b.timeSlot}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full border capitalize ${statusStyles[b.status]}`}>
                    {b.status}
                  </span>
                </div>

                {b.reasonForVisit && <p className="text-sm text-slate-500 mt-3 bg-stone-50 rounded-lg p-2">{b.reasonForVisit}</p>}
                {b.professionalNote && (
                  <p className="text-sm text-slate-600 mt-2 italic">"{b.professionalNote}" — note from professional</p>
                )}

                <div className="flex items-center justify-between mt-3">
                  <p className="text-sm font-semibold text-brand-700">Rs. {b.fees}</p>
                  {b.status === 'pending' && (
                    <button onClick={() => handleCancel(b._id)} className="text-xs text-red-600 font-medium hover:underline">
                      Cancel request
                    </button>
                  )}
                  {b.status === 'completed' && !reviewedIds.includes(b._id) && (
                    <button
                      onClick={() => setReviewingId(reviewingId === b._id ? null : b._id)}
                      className="text-xs text-brand-700 font-semibold hover:underline"
                    >
                      {reviewingId === b._id ? 'Cancel' : 'Leave a review'}
                    </button>
                  )}
                </div>

                {reviewingId === b._id && (
                  <ReviewForm
                    bookingId={b._id}
                    onDone={() => { setReviewingId(null); setReviewedIds([...reviewedIds, b._id]); }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
