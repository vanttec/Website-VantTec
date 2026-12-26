import { Routes, Route } from "react-router-dom";

import { About, Navbar, Research, Awards, Sponsors, Footer } from "./components";
import BoatProject from "./projectsPage/BoatProject";
import DroneProject from "./projectsPage/DroneProject";
import SDVProject from "./projectsPage/SDVProject";
// SubmarineProject is kept in projectsPage/ for future reuse but is not routed here.
// Route /#/uuv (UUVPage) is the active submarine entry point.
import ContactUs from "./components/homePage/ContactUs";
import FooterCIMA from "./components/cimaPage/FooterCIMA";
import HomeTop from "./components/homePage/HomeTop";
import Projects from "./components/homePage/Projects";
import WhatDrivesUs from './components/homePage/WhatDrivesUs';
import RoboBoat2027 from "./pages/roboboat2027/RoboBoat2027";
import BoatPage from "./pages/roboboat2027/BoatPage";

import {
  sdv,
  drone,
  boat,
  submarine,
  juanito,
  maria,
  pedro,
  ana,
} from "./assets";

import HeroCIMA from "./components/cimaPage/HeroCIMA";
import AboutCIMA from "./components/cimaPage/AboutCIMA";
import Calculadora from "./components/cimaPage/Calculadora";
import MitosRealidades from "./components/cimaPage/MitosRealidades";
import Project from "./components/cimaPage/Project";
import UUVProject from "./projectsPage/UUVProject";
import HeroSMALC from "./components/smalcPage/HeroSMALC";
import AboutSMALC from "./components/smalcPage/AboutSMALC";
import TestimonialsSMALC from "./components/smalcPage/TestimonialsSMALC";
import WorkshopSMALC from "./components/smalcPage/WorkshopSMALC";

const App = () => {
  return (
    <div className="relative z-0" style={{ backgroundColor: "#020B2D" }}>
      <Routes>
        <Route
          path="/"
          element={
            <div>
              
              <Navbar />
              <HomeTop />
              <Projects />
              <About />
              <WhatDrivesUs />
              <Awards />
              <Research />
              <Sponsors />
              <ContactUs />
            </div>
          }
        />
        {/* RoboBoat 2027. These pages bring their own Navbar and Footer
            because they run on Theme C (see docs/roboboat-2027/). */}
        <Route path="/roboboat-2027" element={<RoboBoat2027 />} />
        <Route path="/roboboat-2027/:boat" element={<BoatPage />} />
        <Route
          path="/Boat"
          element={
            <div>
              <Navbar />
              <BoatProject />
              <ContactUs fadeFrom="#000" />
            </div>
          }
        />
        <Route
          path="/Drone"
          element={
            <div>
              <Navbar />
              <DroneProject />
              <Footer />
            </div>
          }
        />
        <Route
          path="/SDV"
          element={
            <div>
              <Navbar />
              <SDVProject />
              <Footer />
            </div>
          }
        />
        <Route
          path="/uuv"
          element={
            <div>
              <Navbar />
              <UUVProject />
              <Footer />
            </div>
          }
        />
        <Route
          path="/CIMA"
          element={
            <div className="bg-[#F8EDE8]">
              <div className="bg-hero-pattern bg-cover bg-no-repeat bg-center">
                <Navbar background={"bg-primary"} />
              </div>
              <HeroCIMA />
              <AboutCIMA />
              <Calculadora />
              <MitosRealidades />
              <Project />
              <FooterCIMA />
            </div>
          }
        />
        <Route
          path="/SMALC"
          element={
            <div style={{
              background: 'radial-gradient(circle at 50% 50%, #0165C5 0%, #01072E 50%, #01072E 100%)',
              backgroundAttachment: 'fixed',
              minHeight: '100vh'
            }}>
              <Navbar background={"bg-slate-900/95"} />
              <HeroSMALC />
              <AboutSMALC />
              <TestimonialsSMALC />
              <WorkshopSMALC />
              <Footer />
            </div>
          }
        />
      </Routes>
    </div>
  );
};

export default App;