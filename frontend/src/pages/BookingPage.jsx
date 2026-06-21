import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { getFileUrl } from '../services/api';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

// builds simple 30-min slots between a start and end time, e.g. "10:00" -> "10:30"
const buildSlots = (start, end) => {
  const slots = [];
  let [h, m] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  while (h < endH || (h === endH && m < endM)) {
    const startLabel = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    m += 30;
    if (m >= 60) { m -= 60; h += 1; }
    const endLabel = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    slots.push(`${startLabel} - ${endLabel}`);
  }
  return slots;
};

const BookingPage = () => {
  const { professionalId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get(`/professionals/${professionalId}`)
      .then(({ data }) => setProfile(data.profile))
      .catch(() => setError('Could not load this professional'))
      .finally(() => setLoading(false));
  }, [professionalId]);

  const availableSlots = () => {
    if (!profile || !date) return [];
    const weekday = new Date(date).getDay();
    const dayName = Object.keys(dayMap).find((k) => dayMap[k] === weekday);
    const matching = profile.availability?.find((a) => a.day === dayName);
    if (!matching) return [];
    return buildSlots(matching.startTime, matching.endTime);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: `/book/${professionalId}` } });
      return;
    }
    setError('');
    if (!date || !timeSlot) {
      setError('Please choose both a date and a time slot');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/bookings', { professionalId, date, timeSlot, reasonForVisit: reason });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create your booking, please try again');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading booking details..." />;

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h1 className="text-xl font-bold text-slate-800">Booking request sent!</h1>
        <p className="text-slate-500 text-sm mt-2">
          {profile.user?.fullName} will review your request soon. You can track its status from your dashboard.
        </p>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-6 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm"
        >
          Go to my bookings
        </button>
      </div>
    );
  }

  const slots = availableSlots();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-800">Book an appointment</h1>

      <div className="bg-white border border-stone-200 rounded-2xl shadow-card p-6 mt-5">
        <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
          {profile.user?.profilePhoto ? (
            <img src={getFileUrl(profile.user.profilePhoto)} className="w-12 h-12 rounded-xl object-cover" alt="" />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold">
              {profile.user?.fullName?.charAt(0)}
            </div>
          )}
          <div>
            <p className="font-semibold text-slate-800">{profile.user?.fullName}</p>
            <p className="text-xs text-slate-500">{profile.headline}</p>
          </div>
          <p className="ml-auto font-bold text-brand-700">Rs. {profile.fees}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Choose a date</label>
            <input
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={date}
              onChange={(e) => { setDate(e.target.value); setTimeSlot(''); }}
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm focus:ring-2 focus:ring-brand-200 outline-none"
            />
          </div>

          {date && (
            <div>
              <label className="text-sm font-medium text-slate-700">Available time slots</label>
              {slots.length === 0 ? (
                <p className="text-sm text-slate-500 mt-2 bg-stone-50 rounded-lg p-3">
                  This professional isn't available on the day you picked. Try another date.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                  {slots.map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setTimeSlot(s)}
                      className={`text-xs py-2 rounded-lg border ${
                        timeSlot === s ? 'bg-brand-600 text-white border-brand-600' : 'border-stone-300 text-slate-600 hover:bg-stone-50'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-slate-700">What is this for? (optional)</label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Briefly describe what you need help with, so they can prepare"
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm focus:ring-2 focus:ring-brand-200 outline-none"
            />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>}

          <button
            disabled={submitting}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg disabled:opacity-60"
          >
            {submitting ? 'Sending request...' : 'Send booking request'}
          </button>
          <p className="text-xs text-slate-400 text-center">
            Payment happens in person for now — online payment is coming soon.
          </p>
        </form>
      </div>
    </div>
  );
};

export default BookingPage;
