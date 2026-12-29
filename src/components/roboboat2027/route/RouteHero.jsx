import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

import { hero } from '../../../content/roboboat2027/hero';
import { Container } from '../primitives';
import { BOAT_SPRITE, BUOYS, HOLD_X } from './course';
import './route.css';

// three.js is heavy, so the title and the poster show first
const CourseScene = lazy(() => import('./CourseScene'));

/** Without WebGL the hero keeps its title and the poster. */
class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const place = ({ x, z, width, anchor }) => ({
  '--x': x,
  '--z': z,
  '--w': width,
  '--ax': anchor[0],
  '--ay': anchor[1],
});

/**
 * The opening frame as plain images. onArrive: the boat has glided in.
 * gone: hides it once the scene on top has faded in.
 */
const Poster = ({ still, gone, loaded, onLoad, onArrive }) => (
  <div
    className={`route-poster absolute inset-0 ${gone ? 'opacity-0 transition-opacity duration-0 delay-300' : ''}`}
    aria-hidden="true"
  >
    {BUOYS.map((buoy) => (
      <img key={buoy.url} src={buoy.url} alt="" style={place(buoy)} />
    ))}
    <img
      src={BOAT_SPRITE.url}
      alt=""
      className={`route-arrive ${loaded ? 'is-loaded' : ''}`}
      style={place({ ...BOAT_SPRITE, x: still ? HOLD_X : 0, z: 0 })}
      onLoad={onLoad}
      onError={onLoad}
      onAnimationEnd={onArrive}
    />
  </div>
);

/** Overview hero: the boat scans the gates and drives through them. */
const RouteHero = () => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [inView, setInView] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [arrived, setArrived] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  // The scene takes over once it has drawn a frame and the boat has arrived
  const live = ready && (arrived || reduce);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative z-[1] h-[100svh] min-h-[560px] overflow-hidden">
      <div className="route-scene absolute inset-0">
        <Poster
          still={reduce}
          gone={live}
          loaded={loaded}
          onLoad={() => setLoaded(true)}
          onArrive={() => setArrived(true)}
        />
        {/* The boat image downloads first, then the 3D code */}
        <div className={`absolute inset-0 transition-opacity duration-300 ${live ? 'opacity-100' : 'opacity-0'}`}>
          <SceneBoundary>
            <Suspense fallback={null}>
              {loaded && <CourseScene playing={inView} still={reduce} started={live} onReady={onReady} />}
            </Suspense>
          </SceneBoundary>
        </div>
      </div>

      <Container className="route-lanes relative h-full flex flex-col justify-between pt-28 pb-6 md:pt-36 md:pb-10 pointer-events-none">
        <div className="flex flex-col gap-3 md:gap-4 text-center md:text-left items-center md:items-start">
          <h1 className="font-display text-m-h2 min-[360px]:text-m-h1 md:text-h1 xl:text-display font-bold text-text">
            {hero.title}
          </h1>
          <p className="font-nunito text-m-h4 md:text-m-h3 xl:text-h3 font-bold text-text">{hero.tagline}</p>
          <p className="font-nunito text-m-body md:text-body xl:text-body-lg text-text-2 max-w-[34ch] md:max-w-[44ch]">
            {hero.intro}
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 font-mono text-caption font-normal text-muted">
          <span>{hero.hint}</span>
          <span>{hero.note}</span>
        </div>
      </Container>
    </section>
  );
};

export default RouteHero;
