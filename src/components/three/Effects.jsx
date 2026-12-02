/**
 * CG CONCEPT: Post-Processing Pipeline (Render Pass → Bloom Pass)
 * PRD: CG-07
 * FORMULA: Bright-pass threshold + separable Gaussian blur + additive composite
 * EXPLANATION:
 *   After the 3D scene is rendered to an off-screen framebuffer, the Bloom
 *   post-processing pass extracts pixels brighter than luminanceThreshold (such
 *   as the unlit Sun), blurs them, and adds the glow back onto the final image.
 *   Keying EffectComposer by camera.uuid ensures it rebinds cleanly whenever
 *   the active Perspective or Orthographic camera changes.
 */

import { useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';

export default function Effects() {
  const camera = useThree((s) => s.camera);

  return (
    <EffectComposer key={camera.uuid}>
      <Bloom
        intensity={0.95}
        luminanceThreshold={0.85}
        luminanceSmoothing={0.25}
        mipmapBlur
      />
    </EffectComposer>
  );
}
