const Analytics = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-10 font-sans relative overflow-hidden">
      <div className="absolute bottom-0 left-0 w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none" />
      <div className="relative z-10">
        <h1 className="text-3xl font-bold text-purple-400 mb-2">Alpha Analytics</h1>
        <p className="text-slate-400">Deep dive performance tracking, beta weighting, and asset allocations.</p>
      </div>
    </div>
  );
};

export default Analytics;
