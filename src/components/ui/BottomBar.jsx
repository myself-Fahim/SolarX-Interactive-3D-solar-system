import { Pause, Play, RotateCcw } from 'lucide-react';
import { useSimStore } from '../../store/useSimStore.js';

const SPEEDS = [0.5, 1, 2, 5, 10];

export default function BottomBar() {
  const isPlaying = useSimStore((s) => s.isPlaying);
  const speed = useSimStore((s) => s.speed);
  const simDays = useSimStore((s) => s.simDays);
  const togglePlay = useSimStore((s) => s.togglePlay);
  const setSpeed = useSimStore((s) => s.setSpeed);
  const resetSimulation = useSimStore((s) => s.resetSimulation);

  const years = (simDays / 365.25).toFixed(2);

  return (
    <footer className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 px-4 py-2 bg-slate-950/75 backdrop-blur-md border-t border-cyan-500/20">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 hover:bg-cyan-500/30 text-xs font-semibold transition"
          title="Play / Pause (Space)"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        <button
          type="button"
          onClick={resetSimulation}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900/70 text-slate-300 border border-slate-700 hover:border-cyan-400/50 text-xs transition"
          title="Reset Simulation Time"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>

        <div className="flex items-center gap-1 ml-2">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={`px-2 py-1 rounded text-[11px] font-medium border transition ${
                speed === s
                  ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-900/50 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-slate-400 italic hidden lg:block">
        Sizes and distances are scaled for visibility; this is an educational visualization, not a physically accurate model.
      </p>

      <div className="text-xs font-mono text-cyan-300">
        Day {Math.floor(simDays)} <span className="text-slate-400">({years} yr)</span>
      </div>
    </footer>
  );
}
