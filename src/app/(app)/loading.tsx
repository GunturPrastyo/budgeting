export default function AppLoading() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-48 rounded-2xl border border-slate-800/70 bg-slate-900/80" />
      <div className="grid grid-cols-3 gap-2.5">
        <div className="h-11 rounded-xl bg-slate-900/80" />
        <div className="h-11 rounded-xl bg-slate-900/80" />
        <div className="h-11 rounded-xl bg-slate-900/80" />
      </div>
      <div className="space-y-3.5 pt-2">
        <div className="h-28 rounded-2xl border border-slate-800/60 bg-slate-900/70" />
        <div className="h-28 rounded-2xl border border-slate-800/60 bg-slate-900/70" />
        <div className="h-28 rounded-2xl border border-slate-800/60 bg-slate-900/70" />
      </div>
    </div>
  );
}
