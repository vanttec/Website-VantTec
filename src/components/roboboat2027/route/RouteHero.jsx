import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

import { hero } from '../../../content/roboboat2027/hero';
import { Container } from '../primitives';
import './route.css';

// three.js loads after the title is on screen
const CourseScene = lazy(() => import('./CourseScene'));

/** Without WebGL the hero keeps its title and drops the scene. */
class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Overview hero: the boat scans the gates and drives through them. */
const RouteHero = () => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative z-[1] h-[100svh] min-h-[560px] overflow-hidden">
      <div className="route-scene absolute inset-0">
        <SceneBoundary>
          <Suspense fallback={null}>
            <CourseScene playing={inView} still={reduce} />
          </Suspense>
        </SceneBoundary>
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
