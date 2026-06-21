import { useEffect, useState } from 'react';
import api, { getFileUrl } from '../services/api';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import StarRating from '../components/StarRating';
import { useAuth } from '../context/AuthContext';

const tabs = ['Profile', 'Bookings', 'Certificates', 'Reviews'];
const dayOptions = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ProfessionalDashboard = () => {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState('Profile');
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    category: '', headline: '', bio: '', skills: '', experienceYears: '',
    fees: '', district: '', city: '', area: '', availability: [],
  });

  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [certTitle, setCertTitle] = useState('');
  const [certFiles, setCertFiles] = useState(null);

  const loadProfile = async () => {
    try {
      const { data } = await api.get('/professionals/me/profile');
      setProfile(data.profile);
      setForm({
        category: data.profile.category?._id || '',
        headline: data.profile.headline || '',
        bio: data.profile.bio || '',
        skills: (data.profile.skills || []).join(', '),
        experienceYears: data.profile.experienceYears || '',
        fees: data.profile.fees || '',
        district: data.profile.location?.district || '',
        city: data.profile.location?.city || '',
        area: data.profile.location?.area || '',
        availability: data.profile.availability || [],
      });
    } catch {
      setProfile(null); // no profile yet - that's fine, they'll create one
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const { data } = await api.get('/categories');
      setCategories(data.categories);
      await loadProfile();
      setLoading(false);
    };
    init();
  }, []);

  const loadBookings = async () => {
    const { data } = await api.get('/bookings/received');
    setBookings(data.bookings);
  };

  const loadReviews = async () => {
    if (!profile) return;
    const { data } = await api.get(`/reviews/professional/${profile._id}`);
    setReviews(data.reviews);
  };

  useEffect(() => {
    if (activeTab === 'Bookings') loadBookings();
    if (activeTab === 'Reviews') loadReviews();
  }, [activeTab, profile]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleDay = (day) => {
    const exists = form.availability.find((a) => a.day === day);
    if (exists) {
      setForm({ ...form, availability: form.availability.filter((a) => a.day !== day) });
    } else {
      setForm({ ...form, availability: [...form.availability, { day, startTime: '10:00', endTime: '17:00' }] });
    }
  };

  const updateDayTime = (day, field, value) => {
    setForm({
      ...form,
      availability: form.availability.map((a) => (a.day === day ? { ...a, [field]: value } : a)),
    });
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const { data } = await api.post('/professionals/profile', form);
      setProfile(data.profile);
      setMessage(data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save your profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('profilePhoto', file);
    const { data } = await api.post('/professionals/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setUser({ ...user, profilePhoto: data.profilePhoto });
    localStorage.setItem('pcn_user', JSON.stringify({ ...user, profilePhoto: data.profilePhoto }));
  };

  const handleCertUpload = async (e) => {
    e.preventDefault();
    if (!certFiles || certFiles.length === 0) return;
    const formData = new FormData();
    Array.from(certFiles).forEach((f) => formData.append('certificates', f));
    formData.append('title', certTitle);
    const { data } = await api.post('/professionals/certificates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setProfile({ ...profile, certificates: data.certificates, verificationStatus: 'pending' });
    setCertTitle('');
    setCertFiles(null);
  };

  const respondToBooking = async (id, status) => {
    const note = status === 'rejected' ? window.prompt('Add a quick note for the client (optional)') : '';
    await api.patch(`/bookings/${id}/status`, { status, professionalNote: note || '' });
    loadBookings();
  };

  const toggleAccepting = async () => {
    const { data } = await api.patch('/professionals/availability');
    setProfile(data.profile);
  };

  if (loading) return <Spinner label="Loading your dashboard..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Professional Dashboard</h1>
          {profile && (
            <p className="text-sm mt-1">
              Status:{' '}
              <span
                className={
                  profile.verificationStatus === 'verified'
                    ? 'text-brand-700 font-semibold'
                    : profile.verificationStatus === 'rejected'
                    ? 'text-red-600 font-semibold'
                    : 'text-amber-600 font-semibold'
                }
              >
                {profile.verificationStatus}
              </span>
            </p>
          )}
        </div>
        {profile && (
          <button
            onClick={toggleAccepting}
            className={`text-sm font-semibold px-4 py-2 rounded-lg border ${
              profile.isAcceptingBookings ? 'border-brand-300 text-brand-700 bg-brand-50' : 'border-stone-300 text-slate-500'
            }`}
          >
            {profile.isAcceptingBookings ? '🟢 Accepting bookings' : '⏸ Bookings paused'}
          </button>
        )}
      </div>

      {profile?.verificationStatus === 'rejected' && profile.rejectionReason && (
        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
          Your last submission was rejected: "{profile.rejectionReason}". Please update your certificates and try again.
        </div>
      )}
      {profile?.verificationStatus === 'pending' && (
        <div className="mt-4 bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-lg p-3">
          Your profile is awaiting admin verification. It won't appear in search results until approved.
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mt-6 border-b border-stone-200 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px ${
              activeTab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {activeTab === 'Profile' && (
        <div className="mt-6 bg-white border border-stone-200 rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-6">
            {user.profilePhoto ? (
              <img src={getFileUrl(user.profilePhoto)} className="w-16 h-16 rounded-xl object-cover" alt="" />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center text-xl font-bold">
                {user.fullName.charAt(0)}
              </div>
            )}
            <div>
              <label className="text-sm font-semibold text-brand-700 cursor-pointer">
                Change profile photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              <p className="text-xs text-slate-400">JPG or PNG, up to 5MB</p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700">Profession category</label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm bg-white"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Consultation fee (Rs.)</label>
                <input
                  type="number" required min={0}
                  value={form.fees}
                  onChange={(e) => setForm({ ...form, fees: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">Headline</label>
              <input
                required
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                placeholder="e.g. Senior Civil Engineer, 8 years experience"
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">About you</label>
              <textarea
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell clients about your background and how you can help them"
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700">Skills (comma separated)</label>
                <input
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder="e.g. AutoCAD, Site Supervision"
                  className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Years of experience</label>
                <input
                  type="number" min={0}
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700">District</label>
                <input
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">City</label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Area / Tole</label>
                <input
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">Weekly availability</label>
              <div className="space-y-2 mt-2">
                {dayOptions.map((day) => {
                  const entry = form.availability.find((a) => a.day === day);
                  return (
                    <div key={day} className="flex items-center gap-3">
                      <label className="flex items-center gap-2 w-24 text-sm">
                        <input type="checkbox" checked={!!entry} onChange={() => toggleDay(day)} />
                        {day}
                      </label>
                      {entry && (
                        <>
                          <input
                            type="time"
                            value={entry.startTime}
                            onChange={(e) => updateDayTime(day, 'startTime', e.target.value)}
                            className="px-2 py-1 rounded border border-stone-300 text-sm"
                          />
                          <span className="text-slate-400 text-sm">to</span>
                          <input
                            type="time"
                            value={entry.endTime}
                            onChange={(e) => updateDayTime(day, 'endTime', e.target.value)}
                            className="px-2 py-1 rounded border border-stone-300 text-sm"
                          />
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {message && <p className="text-sm text-brand-700 bg-brand-50 rounded-lg p-2">{message}</p>}

            <button
              disabled={saving}
              className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm disabled:opacity-60"
            >
              {saving ? 'Saving...' : profile ? 'Update profile' : 'Create profile'}
            </button>
          </form>
        </div>
      )}

      {/* Bookings tab */}
      {activeTab === 'Bookings' && (
        <div className="mt-6">
          {bookings.length === 0 ? (
            <EmptyState icon="📬" title="No booking requests yet" message="Once clients book you, requests will show up here." />
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div key={b._id} className="bg-white border border-stone-200 rounded-xl p-5 flex items-start justify-between flex-wrap gap-3">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center font-bold">
                      {b.user?.fullName?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{b.user?.fullName}</p>
                      <p className="text-xs text-slate-500">{b.user?.phone}</p>
                      <p className="text-sm text-slate-600 mt-1">{new Date(b.date).toLocaleDateString()} · {b.timeSlot}</p>
                      {b.reasonForVisit && <p className="text-sm text-slate-500 mt-1">"{b.reasonForVisit}"</p>}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-stone-100 text-slate-600 capitalize">{b.status}</span>
                    {b.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => respondToBooking(b._id, 'accepted')} className="text-xs font-semibold bg-brand-600 text-white px-3 py-1.5 rounded-lg">Accept</button>
                        <button onClick={() => respondToBooking(b._id, 'rejected')} className="text-xs font-semibold border border-red-300 text-red-600 px-3 py-1.5 rounded-lg">Reject</button>
                      </div>
                    )}
                    {b.status === 'accepted' && (
                      <button onClick={() => respondToBooking(b._id, 'completed')} className="text-xs font-semibold bg-emerald-600 text-white px-3 py-1.5 rounded-lg">
                        Mark completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Certificates tab */}
      {activeTab === 'Certificates' && (
        <div className="mt-6 bg-white border border-stone-200 rounded-2xl p-6">
          <h2 className="font-semibold text-slate-700 mb-3">Your uploaded certificates</h2>
          {(!profile?.certificates || profile.certificates.length === 0) ? (
            <p className="text-sm text-slate-500 mb-5">No certificates uploaded yet. Add at least one to get verified.</p>
          ) : (
            <ul className="space-y-2 mb-5">
              {profile.certificates.map((c, i) => (
                <li key={i} className="text-sm flex items-center justify-between bg-stone-50 rounded-lg px-3 py-2">
                  <span>{c.title}</span>
                  <a href={getFileUrl(c.fileUrl)} target="_blank" rel="noreferrer" className="text-brand-700 text-xs font-semibold">View</a>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleCertUpload} className="border-t border-stone-100 pt-5 space-y-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Certificate title</label>
              <input
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                placeholder="e.g. MBBS Degree, Bar Council License"
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Upload file(s)</label>
              <input
                type="file" multiple accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setCertFiles(e.target.files)}
                className="w-full mt-1 text-sm"
              />
            </div>
            <button className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-2 rounded-lg text-sm">
              Upload for review
            </button>
          </form>
        </div>
      )}

      {/* Reviews tab */}
      {activeTab === 'Reviews' && (
        <div className="mt-6">
          {reviews.length === 0 ? (
            <EmptyState icon="⭐" title="No reviews yet" message="Once you complete bookings, client reviews will appear here." />
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r._id} className="bg-white border border-stone-200 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-slate-700">{r.user?.fullName}</p>
                    <StarRating rating={r.rating} size="text-xs" />
                  </div>
                  {r.comment && <p className="text-sm text-slate-600 mt-2">{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfessionalDashboard;
