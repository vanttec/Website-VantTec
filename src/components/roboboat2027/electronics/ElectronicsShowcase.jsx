import { useEffect, useRef } from 'react';
import { MARKUP } from './markup';
import { init } from './scene';
import './electronics.css';

/**
 * Electronics area as approved in the v4 preview: 3D boat with parts and
 * wiring, the mechanism PCB (3D, copper layers, power path), Boat 2
 * architecture, tests, failure log and gallery. Only shown for an area with
 * `showcase: true` in content/roboboat2027/electronics.js; the other areas keep
 * the shared SubsystemDetail layout.
 *
 * The markup is set here, not by React, because scene.js drives it directly
 * (three.js, pins, filters). Cleanup empties it so a re-run starts clean.
 */
const ElectronicsShowcase = () => {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    root.innerHTML = MARKUP;
    const cleanup = init(root);
    return () => {
      cleanup();
      root.innerHTML = '';
    };
  }, []);

  return <div ref={ref} className="elx" />;
};

export default ElectronicsShowcase;
