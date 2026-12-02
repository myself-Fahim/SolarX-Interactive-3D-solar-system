import { useEffect } from 'react';
import { PLANETS } from './data/planets.js';
import { useSimStore } from './store/useSimStore.js';
import Scene from './components/three/Scene.jsx';
import TopBar from './components/ui/TopBar.jsx';
import LeftPanel from './components/ui/LeftPanel.jsx';
import InfoPanel from './components/ui/InfoPanel.jsx';
import BottomBar from './components/ui/BottomBar.jsx';
import CompareModal from './components/ui/CompareModal.jsx';
import DebugPanel from './components/ui/DebugPanel.jsx';

export default function App() {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        useSimStore.getState().togglePlay();
      } else if (e.key === 'r' || e.key === 'R') {
        useSimStore.getState().triggerCameraReset();
      } else if (e.key >= '1' && e.key <= '8') {
        const planet = PLANETS[Number(e.key) - 1];
        if (planet) useSimStore.getState().selectPlanet(planet.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="relative w-screen h-screen bg-[#050814] overflow-hidden">
      {/* Full-screen 3D WebGL Canvas */}
      <div className="absolute inset-0">
        <Scene />
      </div>

      {/* Mission Control HUD Overlay */}
      <div className="pointer-events-none relative z-10 flex flex-col justify-between w-full h-full">
        <TopBar />

        <div className="flex-1 min-h-0 flex items-start justify-between p-3 gap-3">
          <LeftPanel />
          <InfoPanel>
            <DebugPanel />
          </InfoPanel>
        </div>

        <BottomBar />
      </div>

      <CompareModal />
    </div>
  );
}
