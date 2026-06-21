import { useState } from 'react';

const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // no backend endpoint for this yet - it's just a friendly placeholder for now
    setSent(true);
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold text-slate-800">Get in touch</h1>
      <p className="text-slate-500 mt-2">
        Questions, feedback, or want to report an issue with a listing? Send us a message.
      </p>

      {sent ? (
        <div className="mt-8 bg-brand-50 border border-brand-200 text-brand-700 rounded-xl p-5 text-center">
          <p className="font-semibold">Thanks for reaching out!</p>
          <p className="text-sm mt-1">We usually reply within a day or two.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Your name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm focus:ring-2 focus:ring-brand-200 outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input
              type="email" required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm focus:ring-2 focus:ring-brand-200 outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Message</label>
            <textarea
              required rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full mt-1 px-3 py-2.5 rounded-lg border border-stone-300 text-sm focus:ring-2 focus:ring-brand-200 outline-none"
            />
          </div>
          <button className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm">
            Send message
          </button>
        </form>
      )}

      <div className="mt-10 text-sm text-slate-500 space-y-1">
        <p>📍 Kathmandu, Nepal</p>
        <p>✉️ hello@proconnectnepal.com</p>
        <p>📞 +977 1-4000000</p>
      </div>
    </div>
  );
};

export default Contact;
