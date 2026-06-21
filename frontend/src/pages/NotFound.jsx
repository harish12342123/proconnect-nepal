import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <div className="text-5xl mb-4">🧭</div>
    <h1 className="text-2xl font-bold text-slate-800">Looks like this page wandered off</h1>
    <p className="text-slate-500 text-sm mt-2">We couldn't find what you're looking for.</p>
    <Link to="/" className="mt-6 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm">
      Back to home
    </Link>
  </div>
);

export default NotFound;
