const VerifiedBadge = () => (
  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l2.4 2.1 3.1-.5 1 3 2.7 1.7-.9 3.1.9 3.1-2.7 1.7-1 3-3.1-.5L12 22l-2.4-2.1-3.1.5-1-3-2.7-1.7.9-3.1-.9-3.1 2.7-1.7 1-3 3.1.5z" />
      <path d="M9 12.5l2 2 4-4.5" stroke="white" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    Verified
  </span>
);

export default VerifiedBadge;
