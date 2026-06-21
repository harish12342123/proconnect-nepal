// Pure display component - renders filled/empty stars for a given rating
const StarRating = ({ rating = 0, count, size = 'text-sm' }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className={`flex items-center gap-1 ${size}`}>
      <div className="flex text-saffron-500">
        {stars.map((s) => (
          <span key={s}>{s <= Math.round(rating) ? '★' : '☆'}</span>
        ))}
      </div>
      {rating > 0 ? (
        <span className="text-slate-500">
          {rating.toFixed(1)} {count !== undefined && `(${count})`}
        </span>
      ) : (
        <span className="text-slate-400">No ratings yet</span>
      )}
    </div>
  );
};

export default StarRating;
