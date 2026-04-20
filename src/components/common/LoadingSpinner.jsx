import { Activity } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-slate-50 relative overflow-hidden">
      {/* Background ambient gradient for a modern feel */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30%] h-[30%] rounded-full bg-cyan-900/20 blur-[100px]" />
      
      <div className="relative z-10 flex flex-col items-center">
        <Activity className="w-12 h-12 text-cyan-400 animate-spin mb-4" />
        <h2 className="text-slate-200 font-bold uppercase tracking-widest text-sm mb-1">
          Loading Data
        </h2>
        <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden mt-2">
          {/* Faux progress bar animation */}
          <div className="h-full bg-cyan-500 animate-[pulse_1s_ease-in-out_infinite]" />
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
