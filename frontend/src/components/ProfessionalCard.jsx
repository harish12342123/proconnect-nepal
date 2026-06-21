import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import VerifiedBadge from './VerifiedBadge';
import { getFileUrl } from '../services/api';

const ProfessionalCard = ({ pro }) => {
  const photo = getFileUrl(pro.user?.profilePhoto);

  return (
    <Link
      to={`/professionals/${pro._id}`}
      className="block bg-white rounded-2xl border border-stone-200 shadow-card hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 p-5 animate-fade-in"
    >
      <div className="flex items-start gap-4">
        {photo ? (
          <img src={photo} alt={pro.user?.fullName} className="w-16 h-16 rounded-xl object-cover bg-stone-100" />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-lg shrink-0">
            {pro.user?.fullName?.charAt(0) || '?'}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-800 truncate">{pro.user?.fullName}</h3>
            {pro.verificationStatus === 'verified' && <VerifiedBadge />}
          </div>
          <p className="text-sm text-slate-500 truncate">{pro.headline}</p>
          <p className="text-xs text-slate-400 mt-1">{pro.category?.name} · {pro.location?.city}, {pro.location?.district}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-stone-100">
        <StarRating rating={pro.ratingAverage} count={pro.ratingCount} />
        <span className="font-semibold text-brand-700 text-sm">Rs. {pro.fees}<span className="text-slate-400 font-normal">/visit</span></span>
      </div>
    </Link>
  );
};

export default ProfessionalCard;
