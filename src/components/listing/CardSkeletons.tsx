// Mismo alto aproximado que la tarjeta real, para que nada salte al cargar.
const CardSkeletons = ({ count = 6 }: { count?: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} aria-hidden="true" className="h-[410px] animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="h-48 bg-slate-200" />
        <div className="space-y-3 p-4">
          <div className="h-6 w-1/3 rounded bg-slate-200" />
          <div className="h-4 w-4/5 rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-200" />
        </div>
      </div>
    ))}
  </>
);

export default CardSkeletons;
