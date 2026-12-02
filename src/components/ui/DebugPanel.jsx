import { useSimStore } from '../../store/useSimStore.js';

export default function DebugPanel() {
  const debugSnapshot = useSimStore((s) => s.debugSnapshot);
  const shadingModel = useSimStore((s) => s.shadingModel);
  const projection = useSimStore((s) => s.projection);

  const [x, y, z] = debugSnapshot.position;
  const thetaDeg = ((debugSnapshot.orbitAngle * 180) / Math.PI) % 360;
  const rotDeg = ((debugSnapshot.rotationY * 180) / Math.PI) % 360;

  // Three.js stores Matrix4 in column-major order; display as 4 rows x 4 cols.
  const m = debugSnapshot.worldMatrix;
  const rows = [
    [m[0], m[4], m[8], m[12]],
    [m[1], m[5], m[9], m[13]],
    [m[2], m[6], m[10], m[14]],
    [m[3], m[7], m[11], m[15]],
  ];

  return (
    <div className="rounded-lg bg-slate-900/75 border border-cyan-500/20 p-2.5 space-y-2 text-[11px] font-mono">
      <div className="flex items-center justify-between">
        <span className="text-slate-400">Body / FPS</span>
        <span className="text-emerald-300 font-semibold">
          {debugSnapshot.name} · {debugSnapshot.fps} FPS
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-slate-400">Shading / Proj</span>
        <span className="text-cyan-300 capitalize">
          {shadingModel} · {projection === 'perspective' ? 'Persp' : 'Ortho'}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-slate-400">Position (x,y,z)</span>
        <span className="text-slate-200">
          ({x.toFixed(2)}, {y.toFixed(2)}, {z.toFixed(2)})
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-slate-400">Orbit θ / Spin</span>
        <span className="text-slate-200">
          {thetaDeg.toFixed(1)}° / {rotDeg.toFixed(1)}°
        </span>
      </div>

      <div>
        <div className="text-[10px] text-cyan-400/80 mb-1">
          4×4 World Matrix (M_world)
        </div>
        <div className="grid grid-cols-4 gap-1 bg-slate-950/80 p-1.5 rounded border border-slate-800 text-[10px] text-slate-300 text-right">
          {rows.flat().map((val, idx) => (
            <span key={idx}>{Number(val).toFixed(2)}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
