import { useRef } from 'react';
import { Link } from 'react-router-dom';

import Navbar from '../../components/Navbar';
import ContactUs from '../../components/homePage/ContactUs';
import { Container, MediaSlot, Enter } from '../../components/roboboat2027/primitives';
import { FOCUS } from '../../components/roboboat2027/utils';
import FleetCard from '../../components/roboboat2027/FleetCard';
import AreaCard from '../../components/roboboat2027/AreaCard';
import MemberStrip from '../../components/roboboat2027/MemberStrip';
import LogoGrid from '../../components/roboboat2027/LogoGrid';
import HistoryDesigns from '../../components/roboboat2027/history/HistoryDesigns';
import { ScrollMemory } from '../../components/roboboat2027/useScrollMemory';
import RouteHero from '../../components/roboboat2027/route/RouteHero';
import RouteLine from '../../components/roboboat2027/route/RouteLine';

import { boats } from '../../content/roboboat2027/boats';
import { team } from '../../content/roboboat2027/team';
import { sponsors } from '../../content/roboboat2027/sponsors';
import { AREA_IDS } from '../../content/roboboat2027/types';

// Page 1 — RoboBoat 2027 overview (build spec §3).
// Order: hero → fleet → one section per boat → team → sponsors → contact.
// RouteLine draws the boat's route between the elements marked data-route.

const BoatSection = ({ boat }) => (
  <Enter data-route="boat" className="flex flex-col gap-8">
    <div className="flex items-center justify-between gap-6 flex-wrap">
      <h2 className="font-display text-m-h2 md:text-h2 text-text">{boat.name}</h2>
      <Link
        to={`/roboboat-2027/${boat.slug}`}
        className={`border border-border-strong text-text font-bold rounded-sm min-h-12 px-5 inline-flex items-center gap-2.5 hover:bg-surface-raised transition-colors duration-hover ease-sea ${FOCUS}`}
      >
        Open {boat.name} page →
      </Link>
    </div>

    <MediaSlot
      label={boat.video.label}
      src={boat.video.src}
      alt={boat.video.alt}
      ratio="aspect-[16/7]"
    />

    {/* Gaps are one channel wide, so the route fits between the cards */}
    <div data-route="areas" className="route-gap grid grid-cols-1 min-[360px]:grid-cols-2 xl:grid-cols-4 md:pt-6 xl:pt-12">
      {AREA_IDS.map((id) => (
        <AreaCard
          key={id}
          area={boat.areas[id]}
          variant="link"
          href={`/roboboat-2027/${boat.slug}?tab=subsystems&area=${id}`}
        />
      ))}
    </div>
  </Enter>
);

const RoboBoat2027 = () => {
  const rootRef = useRef(null);

  return (
    <div ref={rootRef} className="rb27 relative min-h-screen overflow-x-clip">
      {/* Top when arriving from a link; last position when coming back */}
      <ScrollMemory />
      <Navbar />
      <RouteHero />

      <Container className="route-lanes relative z-[1]">
        {/* Meet the fleet */}
        <Enter className="pt-18 md:pt-24 flex flex-col gap-10">
          <h2 data-route="fleet-title" className="self-start font-display text-m-h2 md:text-h2 text-text">
            Meet the fleet
          </h2>
          <div data-route="fleet" className="route-gap grid grid-cols-1 md:grid-cols-2">
            {boats.map((b) => (
              <FleetCard key={b.slug} boat={b} />
            ))}
          </div>
        </Enter>

        {/* One section per boat */}
        {boats.map((b) => (
          <div key={b.slug} className="pt-18 md:pt-32">
            <BoatSection boat={b} />
          </div>
        ))}

        {/* RoboBoat history: design options A–C (history/HistoryDesigns.jsx) */}
        <Enter as="section" id="history" className="pt-18 md:pt-32 flex flex-col gap-8 md:gap-12">
          {/* Section header (guide §10.1): eyebrow with the yellow line, h2, intro */}
          <header className="flex flex-col gap-3 md:gap-4 max-w-prose">
            <p className="font-mono text-[11px] md:text-eyebrow uppercase tracking-[.14em] text-muted inline-flex items-center gap-3">
              <span className="w-6 h-0.5 bg-accent" aria-hidden="true" />
              History
            </p>
            <h2 className="font-display text-m-h2 md:text-h2 text-text">Our RoboBoat history</h2>
            <p className="text-m-body-lg md:text-body-lg text-text-2">
              Every season since 2017, with the boat we raced and its design report.
            </p>
          </header>
          <HistoryDesigns />
        </Enter>

        {/* Team */}
        <Enter className="pt-18 md:pt-32">
          <MemberStrip
            members={team}
            teamPhoto={{ label: 'Team photo', alt: 'VantTEC RoboBoat 2027 team' }}
          />
        </Enter>

        {/* Sponsors */}
        <Enter className="pt-18 md:pt-32">
          <LogoGrid sponsors={sponsors} />
        </Enter>
      </Container>

      {/* No z-index here, so the end of the route paints over the photo and
          still passes behind the Contact Us text */}
      <div data-route="contact" className="relative mt-32">
        <ContactUs fadeFrom="var(--color-bg)" />
      </div>

      {/* After Contact Us in the DOM so it draws over it; sections with z-[1] stay on top */}
      <RouteLine rootRef={rootRef} />
    </div>
  );
};

export default RoboBoat2027;
