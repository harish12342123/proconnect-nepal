const About = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold text-slate-800">About ProConnect Nepal</h1>
      <p className="text-slate-500 mt-3 leading-relaxed">
        Finding a professional you can trust shouldn't mean asking five different people for a
        recommendation and hoping for the best. ProConnect Nepal was built to make that easier —
        one place to search, compare, and book verified doctors, lawyers, engineers, tutors, and
        other professionals across the country.
      </p>

      <div className="grid sm:grid-cols-2 gap-6 mt-10">
        <div className="bg-white border border-stone-200 rounded-2xl p-6">
          <div className="text-2xl mb-2">🛡️</div>
          <h2 className="font-semibold text-slate-800">Verification first</h2>
          <p className="text-sm text-slate-500 mt-1">
            Every professional submits their certificates before they're allowed to appear in search
            results or accept a booking. Our team reviews each submission by hand.
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-6">
          <div className="text-2xl mb-2">⭐</div>
          <h2 className="font-semibold text-slate-800">Real reviews only</h2>
          <p className="text-sm text-slate-500 mt-1">
            You can only leave a review after completing an actual appointment, so ratings reflect
            real experiences, not random opinions.
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-6">
          <div className="text-2xl mb-2">📍</div>
          <h2 className="font-semibold text-slate-800">Local, by design</h2>
          <p className="text-sm text-slate-500 mt-1">
            Search by district and city so you find someone who's actually nearby, not just highly
            ranked somewhere across the country.
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-6">
          <div className="text-2xl mb-2">🤝</div>
          <h2 className="font-semibold text-slate-800">Fair for professionals too</h2>
          <p className="text-sm text-slate-500 mt-1">
            Professionals get a simple dashboard to manage bookings and build a reputation through
            genuine client feedback — no hidden fees to get listed.
          </p>
        </div>
      </div>

      <p className="text-sm text-slate-400 mt-12 text-center">
        Built as a student/portfolio project to demonstrate a full-stack marketplace application.
      </p>
    </div>
  );
};

export default About;
