import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-brand-900 text-stone-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 font-extrabold text-lg text-white mb-3">
            <span className="w-8 h-8 rounded-lg bg-saffron-500 text-white flex items-center justify-center text-sm">PN</span>
            ProConnect Nepal
          </div>
          <p className="text-sm text-stone-400 leading-relaxed">
            Connecting you with verified professionals across Nepal — doctors, lawyers, engineers and more, in one place.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/professionals" className="hover:text-white">Find Professionals</Link></li>
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">For Professionals</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/register" className="hover:text-white">Join as a Professional</Link></li>
            <li><Link to="/login" className="hover:text-white">Professional Login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3 text-sm">Get in touch</h4>
          <ul className="space-y-2 text-sm text-stone-400">
            <li>Kathmandu, Nepal</li>
            <li>hello@proconnectnepal.com</li>
            <li>+977 1-4000000</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} ProConnect Nepal. Built to help people find professionals they can trust.
      </div>
    </footer>
  );
};

export default Footer;
