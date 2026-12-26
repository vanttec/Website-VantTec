import { useSearchParams, useParams, Navigate, Link } from 'react-router-dom';

import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { Container, MediaSlot, Pending, StatBlock, SpecList } from '../../components/roboboat2027/primitives';
import { FOCUS } from '../../components/roboboat2027/utils';
import BoatTabs from '../../components/roboboat2027/BoatTabs';
import AreaCard from '../../components/roboboat2027/AreaCard';
import SubsystemDetail from '../../components/roboboat2027/SubsystemDetail';
import SeasonViews from '../../components/roboboat2027/season/SeasonViews';
import TestList from '../../components/roboboat2027/TestList';
import DocCard from '../../components/roboboat2027/DocCard';
import Pager from '../../components/roboboat2027/Pager';
import { useScrollMemory } from '../../components/roboboat2027/useScrollMemory';

import { getBoat, getNextBoat } from '../../content/roboboat2027/boats';
import { AREA_IDS, TAB_IDS } from '../../content/roboboat2027/types';

// Page 2 — one boat (build spec §4).
// The tab and the selected area live in the URL (?tab=…&area=…) so a judge can
// share or bookmark an exact view and the back button works.

const DEFAULT_TAB = 'overview';
const DEFAULT_AREA = 'mechanical';

const BoatPage = () => {
  const { boat: slug } = useParams();
  const [params, setParams] = useSearchParams();
  // Top when arriving from a link; last position when coming back.
  // (Hooks must run before the early return below.)
  useScrollMemory();

  const boat = getBoat(slug);
  // Unknown slug → back to the overview, the HashRouter equivalent of notFound().
  if (!boat) return <Navigate to="/roboboat-2027" replace />;

  // Invalid values fall back to the defaults rather than rendering nothing.
  const rawTab = params.get('tab');
  const rawArea = params.get('area');
  const tab = TAB_IDS.includes(rawTab) ? rawTab : DEFAULT_TAB;
  const areaId = AREA_IDS.includes(rawArea) ? rawArea : DEFAULT_AREA;

  // replace (not push) and no scroll jump: switching tabs shouldn't fill the
  // back button with every tab the visitor tried.
  const setTab = (next) => {
    const p = new URLSearchParams(params);
    p.set('tab', next);
    if (next !== 'subsystems') p.delete('area');
    setParams(p, { replace: true, preventScrollReset: true });
  };

  const setArea = (next) => {
    const p = new URLSearchParams(params);
    p.set('tab', 'subsystems');
    p.set('area', next);
    setParams(p, { replace: true, preventScrollReset: true });
  };

  const nextBoat = getNextBoat(slug);

  const panels = {
    overview: (
      <div className="flex flex-col gap-12">
        <MediaSlot
          label={boat.video.label}
          src={boat.video.src}
          alt={boat.video.alt}
          ratio="aspect-[16/7]"
        />
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
          {boat.stats.map((s, i) => (
            <StatBlock key={s.label || `stat-${i}`} {...s} />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[5fr_7fr]">
          <div className="bg-surface border border-border rounded-md p-6">
            {boat.description ? (
              <p className="text-m-body md:text-body text-text-2 max-w-prose">{boat.description}</p>
            ) : (
              <Pending
                kind="DATA"
                missing="Short description — 2 to 3 sentences on this boat"
                minH="min-h-[160px]"
              />
            )}
          </div>
          <div className="bg-surface border border-border rounded-md p-6">
            <SpecList items={boat.specs} />
          </div>
        </div>
      </div>
    ),

    subsystems: (
      <div className="flex flex-col">
        <div role="group" aria-label="Choose a subsystem" className="grid grid-cols-2 xl:grid-cols-4 gap-6">
          {AREA_IDS.map((id) => (
            <AreaCard
              key={id}
              area={boat.areas[id]}
              variant="select"
              selected={id === areaId}
              onSelect={setArea}
            />
          ))}
        </div>
        <SubsystemDetail area={boat.areas[areaId]} />
      </div>
    ),

    timeline: <SeasonViews boat={boat} />,
    testing: <TestList tests={boat.tests} lessons={boat.lessons} />,
    documents: (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {boat.docs.map((d) => (
          <DocCard key={d.title} doc={d} />
        ))}
      </div>
    ),
  };

  return (
    <div className="rb27 min-h-screen">
      <Navbar />

      <Container className="pt-28 md:pt-32">
        {/* Header: tabs → back link → title (spec §4.1) */}
        {/* The pill is inline-flex, so it needs its own block row or the back
            link below would sit on the same line. */}
        <div>
          <BoatTabs value={tab} onChange={setTab} />
        </div>

        <Link
          to="/roboboat-2027"
          className={`mt-6 inline-block font-mono text-[13px] text-data hover:underline ${FOCUS}`}
        >
          ← RoboBoat 2027
        </Link>

        <h1 className="mt-2 font-display text-m-h1 md:text-h1 text-text">{boat.name}</h1>

        {/* Tab and area swaps are a 200ms fade only (guide §6) — never the
            scroll-triggered enter animation, which would leave the panel
            blank until you scrolled. `key` restarts the fade on each swap. */}
        <div
          key={`${tab}-${areaId}`}
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          className="pt-10 swap-in"
        >
          {panels[tab]}
        </div>

        <Pager nextBoat={nextBoat} />
      </Container>

      <div className="mt-32">
        <Footer />
      </div>
    </div>
  );
};

export default BoatPage;
