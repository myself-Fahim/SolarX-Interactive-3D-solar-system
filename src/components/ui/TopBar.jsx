import { Maximize2, Minimize2, Orbit, RotateCcw, Scale, SunMoon } from 'lucide-react';
import { useState } from 'react';
import { useSimStore } from '../../store/useSimStore.js';

export default function TopBar() {
  const isPlaying = useSimStore((s) => s.isPlaying);
  const eclipseMode = useSimStore((s) => s.eclipseMode);
  const triggerCameraReset = useSimStore((s) => s.triggerCameraReset);
  const triggerEclipseDemo = useSimStore((s) => s.triggerEclipseDemo);
  const exitEclipseMode = useSimStore((s) => s.exitEclipseMode);
  const setCompareOpen = useSimStore((s) => s.setCompareOpen);

  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <header className="pointer-events-auto flex items-center justify-between px-4 py-2.5 bg-slate-950/75 backdrop-blur-md border-b border-cyan-500/20">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-cyan-400">
          <Orbit className="w-5 h-5" />
          <span className="font-bold tracking-[0.2em] text-sm text-slate-100">
            SOLAR<span className="text-cyan-400">X</span>
          </span>
        </div>

        <span
          className={`px-2 py-0.5 text-[11px] font-semibold tracking-wider rounded-full border ${
            eclipseMode
              ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
              : isPlaying
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                : 'bg-slate-700/40 text-slate-300 border-slate-500/40'
          }`}
        >
          {eclipseMode ? 'ECLIPSE DEMO' : isPlaying ? 'PLAYING' : 'PAUSED'}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={eclipseMode ? exitEclipseMode : triggerEclipseDemo}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition ${
            eclipseMode
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
              : 'bg-slate-900/70 text-slate-200 border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200'
          }`}
        >
          <SunMoon className="w-3.5 h-3.5" />
          {eclipseMode ? 'Exit Eclipse' : 'Eclipse Demo'}
        </button>

        <button
          type="button"
          onClick={() => setCompareOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900/70 text-slate-200 border border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200 transition"
        >
          <Scale className="w-3.5 h-3.5" />
          Compare
        </button>

        <button
          type="button"
          onClick={triggerCameraReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900/70 text-slate-200 border border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200 transition"
          title="Reset Camera (R)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset View
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-1.5 rounded-lg bg-slate-900/70 text-slate-300 border border-slate-700 hover:border-cyan-400/50 hover:text-cyan-200 transition"
          title="Toggle Fullscreen"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>
      </div>
    </header>
  );
}
