import { PLANETS, SUN_DATA } from '../../data/planets.js';
import { useSimStore } from '../../store/useSimStore.js';

function SectionTitle({ children }) {
  return (
    <h3 className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400/80 mb-1.5">
      {children}
    </h3>
  );
}

export default function LeftPanel() {
  const selectedId = useSimStore((s) => s.selectedId);
  const selectPlanet = useSimStore((s) => s.selectPlanet);
  const renderMode = useSimStore((s) => s.renderMode);
  const setRenderMode = useSimStore((s) => s.setRenderMode);
  const shadingModel = useSimStore((s) => s.shadingModel);
  const setShadingModel = useSimStore((s) => s.setShadingModel);
  const projection = useSimStore((s) => s.projection);
  const setProjection = useSimStore((s) => s.setProjection);

  const showOrbits = useSimStore((s) => s.showOrbits);
  const showPlanetLabels = useSimStore((s) => s.showPlanetLabels);
  const showMoonLabels = useSimStore((s) => s.showMoonLabels);
  const showAsteroidBelt = useSimStore((s) => s.showAsteroidBelt);
  const toggleOrbits = useSimStore((s) => s.toggleOrbits);
  const togglePlanetLabels = useSimStore((s) => s.togglePlanetLabels);
  const toggleMoonLabels = useSimStore((s) => s.toggleMoonLabels);
  const toggleAsteroidBelt = useSimStore((s) => s.toggleAsteroidBelt);

  const bodies = [SUN_DATA, ...PLANETS];

  return (
    <aside className="pointer-events-auto w-60 max-h-full overflow-y-auto bg-slate-950/70 backdrop-blur-md border border-cyan-500/20 rounded-xl p-3 space-y-4">
      <div>
        <SectionTitle>Celestial Bodies</SectionTitle>
        <div className="grid grid-cols-2 gap-1">
          {bodies.map((body) => {
            const active = selectedId === body.id;
            return (
              <button
                key={body.id}
                type="button"
                onClick={() => selectPlanet(body.id)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-left border transition ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-100 border-cyan-400/60'
                    : 'bg-slate-900/50 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: body.color }}
                />
                <span className="truncate">{body.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <SectionTitle>Render Mode</SectionTitle>
        <div className="grid grid-cols-3 gap-1">
          {['realistic', 'schematic', 'wireframe'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setRenderMode(mode)}
              className={`py-1.5 rounded-lg text-[11px] font-medium capitalize border transition ${
                renderMode === mode
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-900/50 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div>
        <SectionTitle>Shading Model (GLSL)</SectionTitle>
        <div className="grid grid-cols-3 gap-1">
          {['phong', 'gouraud', 'flat'].map((model) => (
            <button
              key={model}
              type="button"
              onClick={() => setShadingModel(model)}
              className={`py-1.5 rounded-lg text-[11px] font-medium capitalize border transition ${
                shadingModel === model
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-900/50 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {model}
            </button>
          ))}
        </div>
      </div>

      <div>
        <SectionTitle>Projection</SectionTitle>
        <div className="grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setProjection('perspective')}
            className={`py-1.5 rounded-lg text-[11px] font-medium border transition ${
              projection === 'perspective'
                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                : 'bg-slate-900/50 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            Perspective
          </button>
          <button
            type="button"
            onClick={() => setProjection('orthographic')}
            className={`py-1.5 rounded-lg text-[11px] font-medium border transition ${
              projection === 'orthographic'
                ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                : 'bg-slate-900/50 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            Ortho Top
          </button>
        </div>
      </div>

      <div>
        <SectionTitle>Visibility</SectionTitle>
        <div className="space-y-1.5 text-xs">
          {[
            ['Orbit Paths', showOrbits, toggleOrbits],
            ['Planet Labels', showPlanetLabels, togglePlanetLabels],
            ['Moon Labels', showMoonLabels, toggleMoonLabels],
            ['Asteroid Belt', showAsteroidBelt, toggleAsteroidBelt],
          ].map(([label, checked, onChange]) => (
            <label
              key={label}
              className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-900/40 cursor-pointer hover:bg-slate-900/70"
            >
              <span className="text-slate-300">{label}</span>
              <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className="accent-cyan-400"
              />
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}
