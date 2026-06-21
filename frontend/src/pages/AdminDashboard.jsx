import { useEffect, useState } from 'react';
import api, { getFileUrl } from '../services/api';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

const tabs = ['Overview', 'Verification Requests', 'Users', 'Professionals', 'Bookings'];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState(null);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [bookings, setBookings] = useState([]);

  const loadTabData = async (tab) => {
    setLoading(true);
    try {
      if (tab === 'Overview') {
        const { data } = await api.get('/admin/reports');
        setReports(data);
      } else if (tab === 'Verification Requests') {
        const { data } = await api.get('/admin/verification-requests');
        setRequests(data.requests);
      } else if (tab === 'Users') {
        const { data } = await api.get('/admin/users');
        setUsers(data.users);
      } else if (tab === 'Professionals') {
        const { data } = await api.get('/admin/professionals');
        setProfessionals(data.professionals);
      } else if (tab === 'Bookings') {
        const { data } = await api.get('/admin/bookings');
        setBookings(data.bookings);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTabData(activeTab); }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleVerificationDecision = async (id, decision) => {
    const adminComment = decision === 'rejected' ? window.prompt('Reason for rejection (shown to the professional):') : '';
    if (decision === 'rejected' && adminComment === null) return; // cancelled prompt
    await api.patch(`/admin/verification-requests/${id}`, { decision, adminComment: adminComment || '' });
    loadTabData('Verification Requests');
  };

  const toggleUser = async (id) => {
    await api.patch(`/admin/users/${id}/toggle-status`);
    loadTabData('Users');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
      <p className="text-slate-500 text-sm mt-1">Manage verification, users, professionals and bookings</p>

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

      <div className="mt-6">
        {loading ? (
          <Spinner label="Loading..." />
        ) : (
          <>
            {activeTab === 'Overview' && reports && (
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { label: 'Total Users', value: reports.totalUsers, icon: '👥' },
                  { label: 'Total Professionals', value: reports.totalProfessionals, icon: '💼' },
                  { label: 'Verified Professionals', value: reports.verifiedProfessionals, icon: '✅' },
                  { label: 'Pending Verifications', value: reports.pendingVerifications, icon: '⏳' },
                  { label: 'Total Bookings', value: reports.totalBookings, icon: '📅' },
                  { label: 'Completed Bookings', value: reports.completedBookings, icon: '🎯' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-stone-200 rounded-2xl p-5">
                    <div className="text-2xl">{stat.icon}</div>
                    <p className="text-2xl font-bold text-slate-800 mt-2">{stat.value}</p>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                  </div>
                ))}
                <div className="bg-brand-700 text-white rounded-2xl p-5 sm:col-span-3">
                  <p className="text-sm text-brand-100">Total revenue from completed bookings</p>
                  <p className="text-3xl font-bold mt-1">Rs. {reports.totalRevenue.toLocaleString()}</p>
                </div>
              </div>
            )}

            {activeTab === 'Verification Requests' && (
              requests.length === 0 ? (
                <EmptyState icon="✅" title="No pending requests" message="You're all caught up — nothing waiting for review." />
              ) : (
                <div className="space-y-4">
                  {requests.map((r) => (
                    <div key={r._id} className="bg-white border border-stone-200 rounded-xl p-5">
                      <div className="flex items-start justify-between flex-wrap gap-3">
                        <div>
                          <p className="font-semibold text-slate-800">{r.professional?.user?.fullName}</p>
                          <p className="text-xs text-slate-500">{r.professional?.user?.email} · {r.professional?.category?.name}</p>
                          <p className="text-sm text-slate-600 mt-2">{r.professional?.headline}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleVerificationDecision(r._id, 'approved')} className="text-xs font-semibold bg-brand-600 text-white px-3 py-1.5 rounded-lg">
                            Approve
                          </button>
                          <button onClick={() => handleVerificationDecision(r._id, 'rejected')} className="text-xs font-semibold border border-red-300 text-red-600 px-3 py-1.5 rounded-lg">
                            Reject
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {r.submittedCertificates?.map((c, i) => (
                          c.fileUrl ? (
                            <a key={i} href={getFileUrl(c.fileUrl)} target="_blank" rel="noreferrer" className="text-xs bg-stone-100 px-3 py-1 rounded-full text-slate-600">
                              📄 {c.title}
                            </a>
                          ) : (
                            <span key={i} className="text-xs bg-stone-100 px-3 py-1 rounded-full text-slate-400">📄 {c.title} (no file)</span>
                          )
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'Users' && (
              <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-stone-50 text-slate-500 text-left">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} className="border-t border-stone-100">
                        <td className="px-4 py-3 font-medium text-slate-700">{u.fullName}</td>
                        <td className="px-4 py-3 text-slate-500">{u.email}</td>
                        <td className="px-4 py-3 capitalize text-slate-500">{u.role}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full ${u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {u.role !== 'admin' && (
                            <button onClick={() => toggleUser(u._id)} className="text-xs font-semibold text-brand-700 hover:underline">
                              {u.isActive ? 'Deactivate' : 'Reactivate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'Professionals' && (
              <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-stone-50 text-slate-500 text-left">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Fees</th>
                      <th className="px-4 py-3">Rating</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {professionals.map((p) => (
                      <tr key={p._id} className="border-t border-stone-100">
                        <td className="px-4 py-3 font-medium text-slate-700">{p.user?.fullName}</td>
                        <td className="px-4 py-3 text-slate-500">{p.category?.name}</td>
                        <td className="px-4 py-3 text-slate-500">Rs. {p.fees}</td>
                        <td className="px-4 py-3 text-slate-500">{p.ratingAverage || '—'}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                            p.verificationStatus === 'verified' ? 'bg-emerald-50 text-emerald-700'
                              : p.verificationStatus === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {p.verificationStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'Bookings' && (
              bookings.length === 0 ? (
                <EmptyState icon="📅" title="No bookings yet" />
              ) : (
                <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-stone-50 text-slate-500 text-left">
                      <tr>
                        <th className="px-4 py-3">Client</th>
                        <th className="px-4 py-3">Professional</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Fees</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b._id} className="border-t border-stone-100">
                          <td className="px-4 py-3 text-slate-700">{b.user?.fullName}</td>
                          <td className="px-4 py-3 text-slate-500">{b.professional?.user?.fullName}</td>
                          <td className="px-4 py-3 text-slate-500">{new Date(b.date).toLocaleDateString()}</td>
                          <td className="px-4 py-3 text-slate-500">Rs. {b.fees}</td>
                          <td className="px-4 py-3 capitalize text-slate-500">{b.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
