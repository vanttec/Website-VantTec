/* eslint-disable react/no-unknown-property -- three.js props (object, args, intensity) on R3F elements */
import { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, Center, OrbitControls, useGLTF } from '@react-three/drei';
import { Box } from 'lucide-react';

/**
 * Interactive 3D model in place of an area's intro video (spec §4.3 keeps the
 * 16:9 slot; only what fills it changes). Used when an area has `model` in
 * boats.js. Drag rotates; pinch or ⌘/Ctrl + scroll zooms, so a plain scroll
 * still moves the page instead of getting stuck on the canvas.
 */

const Model = ({ src }) => {
  const { scene } = useGLTF(src); // drei decodes meshopt-compressed .glb files
  return (
    <Bounds fit clip observe margin={1.15}>
      <Center>
        <primitive object={scene} />
      </Center>
    </Bounds>
  );
};

const ModelViewer = ({ model, ratio = 'aspect-video' }) => {
  const wrap = useRef(null);
  // A plain wheel never reaches the canvas, so the page scrolls. ⌘/Ctrl +
  // wheel (and a trackpad pinch, which browsers send as ctrl + wheel) zooms.
  // Touch pinch is a separate event and keeps working.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      if (!(e.ctrlKey || e.metaKey)) e.stopPropagation();
    };
    el.addEventListener('wheel', onWheel, { capture: true });
    return () => el.removeEventListener('wheel', onWheel, { capture: true });
  }, []);

  return (
    <figure className="flex flex-col gap-3">
      <div
        ref={wrap}
        className={`${ratio} relative rounded-md overflow-hidden border border-border bg-[radial-gradient(ellipse_at_center,_#2a4a86_0%,_#0f1f45_75%)] touch-pan-y`}
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0.9, 0.9, 1.2], fov: 35 }}
          aria-label={model.alt}
          role="img"
        >
          <hemisphereLight args={['#ffffff', '#1b2c55', 1.1]} />
          <directionalLight position={[3, 5, 2]} intensity={1.8} />
          <directionalLight position={[-3, 2, -2]} intensity={0.6} />
          <Suspense fallback={null}>
            <Model src={model.src} />
          </Suspense>
          <OrbitControls makeDefault enablePan={false} enableDamping />
        </Canvas>
        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-glass backdrop-blur-[16px] border border-white/20 px-3 py-1 font-mono text-[11px] tracking-[.1em] uppercase text-text">
          <Box size={12} strokeWidth={1.75} aria-hidden="true" />
          3D · drag to rotate
        </span>
      </div>
      {model.caption && (
        <figcaption className="text-m-small md:text-small text-muted">{model.caption}</figcaption>
      )}
    </figure>
  );
};

export default ModelViewer;
