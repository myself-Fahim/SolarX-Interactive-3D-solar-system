import { create } from 'zustand';

/**
 * Shared mutable clock ref used inside useFrame so 60 FPS animation
 * never triggers React re-renders. UI components read snapshots at <= 5 Hz.
 */
export const simClock = {
  simTime: 0,
};

export const useSimStore = create((set) => ({
  // Simulation clock controls
  isPlaying: true,
  speed: 1,
  simDays: 0,

  // Selection & hover (CG-09)
  selectedId: 'earth',
  hoveredId: null,

  // Camera & projection (CG-04)
  projection: 'perspective', // 'perspective' | 'orthographic'
  cameraResetTrigger: 0,
  flyToTrigger: 0,

  // Rendering & shading modes (CG-05, FR-07)
  renderMode: 'realistic', // 'realistic' | 'schematic' | 'wireframe'
  shadingModel: 'phong', // 'phong' | 'gouraud' | 'flat'

  // Visibility toggles (FR-10)
  showOrbits: true,
  showPlanetLabels: true,
  showMoonLabels: false,
  showAsteroidBelt: true,

  // Eclipse mode (CG-08, FR-13)
  eclipseMode: false,

  // UI modals & panels
  compareOpen: false,
  debugOpen: true,

  // Throttled live CG debug snapshot (updated at most 5x/sec)
  debugSnapshot: {
    name: 'Earth',
    position: [0, 0, 0],
    rotationY: 0,
    orbitAngle: 0,
    worldMatrix: Array(16).fill(0),
    fps: 60,
  },

  // Actions
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setSpeed: (speed) => set({ speed }),
  resetSimulation: () => {
    simClock.simTime = 0;
    set({ simDays: 0, eclipseMode: false });
  },
  setSimDays: (simDays) => set({ simDays }),

  selectPlanet: (id) =>
    set((state) => ({
      selectedId: id,
      flyToTrigger: id ? state.flyToTrigger + 1 : state.flyToTrigger,
    })),
  setHoveredId: (hoveredId) => set({ hoveredId }),

  toggleProjection: () =>
    set((state) => ({
      projection: state.projection === 'perspective' ? 'orthographic' : 'perspective',
    })),
  setProjection: (projection) => set({ projection }),
  triggerCameraReset: () =>
    set((state) => ({
      selectedId: null,
      eclipseMode: false,
      cameraResetTrigger: state.cameraResetTrigger + 1,
    })),

  setRenderMode: (renderMode) => set({ renderMode }),
  setShadingModel: (shadingModel) => set({ shadingModel }),

  toggleOrbits: () => set((state) => ({ showOrbits: !state.showOrbits })),
  togglePlanetLabels: () =>
    set((state) => ({ showPlanetLabels: !state.showPlanetLabels })),
  toggleMoonLabels: () =>
    set((state) => ({ showMoonLabels: !state.showMoonLabels })),
  toggleAsteroidBelt: () =>
    set((state) => ({ showAsteroidBelt: !state.showAsteroidBelt })),

  triggerEclipseDemo: () =>
    set((state) => ({
      eclipseMode: true,
      selectedId: 'earth',
      isPlaying: false,
      flyToTrigger: state.flyToTrigger + 1,
    })),
  exitEclipseMode: () => set({ eclipseMode: false }),

  setCompareOpen: (compareOpen) => set({ compareOpen }),
  setDebugOpen: (debugOpen) => set({ debugOpen }),
  setDebugSnapshot: (debugSnapshot) => set({ debugSnapshot }),
}));
