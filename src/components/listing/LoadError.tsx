const LoadError = ({ onRetry }: { onRetry: () => void }) => (
  <div role="alert" className="rounded-card border border-slate-200 bg-white p-8 text-center">
    <p className="font-semibold text-brand-navy">No pudimos cargar las propiedades.</p>
    <p className="mt-1 text-sm text-ink-muted">Revisá tu conexión y volvé a intentar.</p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-4 min-h-touch rounded-control bg-brand-orange-600 px-6 font-semibold text-white hover:bg-brand-orange-700"
    >
      Reintentar
    </button>
  </div>
);

export default LoadError;
