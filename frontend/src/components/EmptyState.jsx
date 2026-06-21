const EmptyState = ({ icon = '🔍', title, message, action }) => (
  <div className="text-center py-16 px-4">
    <div className="text-4xl mb-3">{icon}</div>
    <h3 className="font-semibold text-slate-700 text-lg">{title}</h3>
    {message && <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">{message}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
