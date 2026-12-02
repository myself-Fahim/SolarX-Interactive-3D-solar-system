import { useState } from 'react';
import { X } from 'lucide-react';
import { PLANETS } from '../../data/planets.js';
import { useSimStore } from '../../store/useSimStore.js';

export default function CompareModal() {
  const compareOpen = useSimStore((s) => s.compareOpen);
  const setCompareOpen = useSimStore((s) => s.setCompareOpen);

  const [leftId, setLeftId] = useState('earth');
  const [rightId, setRightId] = useState('jupiter');

  if (!compareOpen) return null;

  const planetA = PLANETS.find((p) => p.id === leftId) || PLANETS[2];
  const planetB = PLANETS.find((p) => p.id === rightId) || PLANETS[4];

  const maxKm = Math.max(planetA.real.diameterKm, planetB.real.diameterKm);
  const sizeA = Math.max(12, Math.round((planetA.real.diameterKm / maxKm) * 84));
  const sizeB = Math.max(12, Math.round((planetB.real.diameterKm / maxKm) * 84));

  const rows = [
    ['Diameter', planetA.real.diameter, planetB.real.diameter],
    ['Mass', planetA.real.mass, planetB.real.mass],
    ['Distance from Sun', planetA.real.distanceFromSun, planetB.real.distanceFromSun],
    ['Orbital Period', planetA.real.orbitalPeriod, planetB.real.orbitalPeriod],
    ['Rotation Period', planetA.real.rotationPeriod, planetB.real.rotationPeriod],
    ['Moons', String(planetA.real.moons), String(planetB.real.moons)],
    ['Axial Tilt', planetA.real.axialTilt, planetB.real.axialTilt],
  ];

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl bg-slate-950/95 border border-cyan-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-semibold text-cyan-300 tracking-wide">
            PLANET COMPARISON
          </h2>
          <button
            type="button"
            onClick={() => setCompareOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <select
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
          >
            {PLANETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
          >
            {PLANETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Relative size preview */}
        <div className="flex items-center justify-around py-3 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex flex-col items-center gap-2">
            <div
              className="rounded-full shadow-lg"
              style={{
                width: `${sizeA}px`,
                height: `${sizeA}px`,
                backgroundColor: planetA.color,
              }}
            />
            <span className="text-xs text-slate-200 font-medium">{planetA.name}</span>
          </div>

          <span className="text-xs text-slate-500 font-semibold">VS</span>

          <div className="flex flex-col items-center gap-2">
            <div
              className="rounded-full shadow-lg"
              style={{
                width: `${sizeB}px`,
                height: `${sizeB}px`,
                backgroundColor: planetB.color,
              }}
            />
            <span className="text-xs text-slate-200 font-medium">{planetB.name}</span>
          </div>
        </div>

        <div className="space-y-1.5">
          {rows.map(([label, valA, valB]) => (
            <div
              key={label}
              className="grid grid-cols-3 text-xs py-1.5 border-b border-slate-800/60"
            >
              <span className="text-slate-400">{label}</span>
              <span className="text-slate-100 text-center font-medium">{valA}</span>
              <span className="text-slate-100 text-center font-medium">{valB}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
