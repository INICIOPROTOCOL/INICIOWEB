import { Component } from 'react';

export const PageLoader = () => (
  <div role="status" className="flex min-h-[60vh] items-center justify-center bg-white">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-navy-100 border-t-brand-orange" />
    <span className="sr-only">Cargando…</span>
  </div>
);

/** Errores de render o de carga de una pagina (por ejemplo, tras un deploy). */
export class PageErrorBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Error al mostrar la página:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-gutter text-center">
        <h1 className="font-poppins text-h2 font-bold text-brand-navy">Algo salió mal</h1>
        <p className="mt-3 text-ink-muted">No pudimos mostrar esta página. Probá recargarla.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 min-h-touch rounded-control bg-brand-orange-600 px-6 font-semibold text-white hover:bg-brand-orange-700"
        >
          Recargar
        </button>
      </div>
    );
  }
}
