import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { getFileUrl } from '../services/api';
import StarRating from '../components/StarRating';
import VerifiedBadge from '../components/VerifiedBadge';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';

const ProfessionalProfilePage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [profileRes, reviewsRes] = await Promise.all([
          api.get(`/professionals/${id}`),
          api.get(`/reviews/professional/${id}`),
        ]);
        setProfile(profileRes.data.profile);
        setReviews(reviewsRes.data.reviews);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load this profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Spinner label="Loading profile..." />;
  if (error) return <EmptyState icon="😕" title="Something went wrong" message={error} />;
  if (!profile) return null;

  const canBook = !user || user.role === 'user';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white border border-stone-200 rounded-2xl shadow-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row gap-6">
          {profile.user?.profilePhoto ? (
            <img src={getFileUrl(profile.user.profilePhoto)} alt={profile.user.fullName} className="w-28 h-28 rounded-2xl object-cover bg-stone-100" />
          ) : (
            <div className="w-28 h-28 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center text-3xl font-bold">
              {profile.user?.fullName?.charAt(0)}
            </div>
          )}

          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-800">{profile.user?.fullName}</h1>
              {profile.verificationStatus === 'verified' && <VerifiedBadge />}
            </div>
            <p className="text-slate-500 mt-1">{profile.headline}</p>
            <p className="text-sm text-slate-400 mt-1">
              {profile.category?.name} · {profile.location?.area ? `${profile.location.area}, ` : ''}
              {profile.location?.city}, {profile.location?.district}
            </p>

            <div className="flex items-center gap-4 mt-3">
              <StarRating rating={profile.ratingAverage} count={profile.ratingCount} />
              <span className="text-sm text-slate-400">·</span>
              <span className="text-sm text-slate-500">{profile.experienceYears} yrs experience</span>
              <span className="text-sm text-slate-400">·</span>
              <span className="text-sm text-slate-500">{profile.totalBookings} bookings completed</span>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-2xl font-bold text-brand-700">Rs. {profile.fees}</p>
            <p className="text-xs text-slate-400 mb-3">per consultation</p>
            {canBook ? (
              profile.isAcceptingBookings ? (
                <Link
                  to={`/book/${profile._id}`}
                  className="block bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
                >
                  Book Appointment
                </Link>
              ) : (
                <p className="text-xs text-red-500 font-medium mt-2">Not accepting bookings right now</p>
              )
            ) : null}
          </div>
        </div>

        {profile.bio && (
          <div className="mt-6 pt-6 border-t border-stone-100">
            <h2 className="font-semibold text-slate-700 mb-2">About</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{profile.bio}</p>
          </div>
        )}

        {profile.skills?.length > 0 && (
          <div className="mt-5">
            <h2 className="font-semibold text-slate-700 mb-2 text-sm">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span key={s} className="text-xs bg-stone-100 text-slate-600 px-3 py-1 rounded-full">{s}</span>
              ))}
            </div>
          </div>
        )}

        {profile.availability?.length > 0 && (
          <div className="mt-5">
            <h2 className="font-semibold text-slate-700 mb-2 text-sm">Availability</h2>
            <div className="flex flex-wrap gap-2">
              {profile.availability.map((a, i) => (
                <span key={i} className="text-xs bg-brand-50 text-brand-700 px-3 py-1 rounded-full">
                  {a.day} {a.startTime}–{a.endTime}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reviews */}
      <div className="mt-8">
        <h2 className="font-bold text-slate-800 text-lg mb-4">Client reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <EmptyState icon="📝" title="No reviews yet" message="Be the first to book and share your experience." />
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="bg-white border border-stone-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-slate-700">{r.user?.fullName}</p>
                  <StarRating rating={r.rating} size="text-xs" />
                </div>
                {r.comment && <p className="text-sm text-slate-600 mt-2">{r.comment}</p>}
                <p className="text-xs text-slate-400 mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfessionalProfilePage;
