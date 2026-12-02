import { ChevronDown, ChevronUp } from 'lucide-react';
import { PLANETS, SUN_DATA } from '../../data/planets.js';
import { useSimStore } from '../../store/useSimStore.js';

export default function InfoPanel({ children }) {
  const selectedId = useSimStore((s) => s.selectedId);
  const debugOpen = useSimStore((s) => s.debugOpen);
  const setDebugOpen = useSimStore((s) => s.setDebugOpen);

  const body =
    selectedId === 'sun'
      ? SUN_DATA
      : PLANETS.find((p) => p.id === selectedId) || PLANETS[2];

  const stats = [
    ['Diameter', body.real.diameter],
    ['Mass', body.real.mass],
    ['Distance from Sun', body.real.distanceFromSun],
    ['Orbital Period', body.real.orbitalPeriod],
    ['Rotation Period', body.real.rotationPeriod],
    ['Moons', String(body.real.moons)],
    ['Axial Tilt', body.real.axialTilt],
  ];

  return (
    <aside className="pointer-events-auto w-72 max-h-full overflow-y-auto bg-slate-950/70 backdrop-blur-md border border-cyan-500/20 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center gap-2.5 border-b border-slate-800 pb-2.5">
        <span
          className="w-4 h-4 rounded-full shrink-0 shadow"
          style={{ backgroundColor: body.color }}
        />
        <div>
          <h2 className="text-sm font-semibold text-slate-100">{body.name}</h2>
          <p className="text-[11px] text-cyan-400/80">
            {body.id === 'sun' ? 'G-Type Main-Sequence Star' : 'Solar System Planet'}
          </p>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-slate-300">
        {body.real.description}
      </p>

      <div className="space-y-1.5 pt-1">
        {stats.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between text-xs py-1 border-b border-slate-800/60"
          >
            <span className="text-slate-400">{label}</span>
            <span className="text-slate-100 font-medium text-right">{value}</span>
          </div>
        ))}
      </div>

      {/* Collapsible CG Debug Panel slot */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setDebugOpen(!debugOpen)}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/15 transition"
        >
          <span>CG Live Debug Panel</span>
          {debugOpen ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        {debugOpen && <div className="mt-2">{children}</div>}
      </div>
    </aside>
  );
}
