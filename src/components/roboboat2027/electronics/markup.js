// Static markup of the Electronics showcase, ported from the approved v4 preview.
// The scene script (scene.js) fills the empty containers from content/roboboat2027/electronicsShowcase.js.
export const MARKUP = `
<nav class="secnav" aria-label="On this page"><div class="wrap" id="secnav"><a href="#top3d">Overview</a><a href="#design">Design</a><a href="#components">Components</a><a href="#tests">Tests</a><a href="#failures">Failures</a><a href="#gallery">Gallery</a></div></nav>
<div class="wrap" id="top3d">
  <div class="x-hero">
    <div class="stage" id="stage">
      <canvas id="c" aria-label="3D model of the boat. Drag to rotate, pinch or scroll to zoom."></canvas>
      <div class="pins" id="pins"></div>
      <div class="hint" id="hint">Drag to rotate · tap a yellow dot · pinch or ⌘ + scroll to zoom</div>
      <div class="load" id="load"><div>Loading 3D model<span id="lp"></span><div class="bar"><i id="lb"></i></div></div></div>
      <div class="tools">
        <button id="xray" aria-pressed="false">X-ray</button>
        <button id="wire" aria-pressed="false">Show wiring</button>
        <button id="labels" aria-pressed="false">All labels</button>
        <button id="water" aria-pressed="true">Water</button>
        <button id="reset">Reset view</button>
        <div class="key" id="key" role="group" aria-label="Show one kind of signal"><button data-bus="all" aria-pressed="true">All</button><button data-bus="pow" aria-pressed="false"><b style="background:var(--pow)"></b>Power</button><button data-bus="can" aria-pressed="false"><b style="background:var(--can)"></b>CAN</button><button data-bus="pwm" aria-pressed="false"><b style="background:#fff"></b>PWM / motor</button><button data-bus="data" aria-pressed="false"><b style="background:var(--data)"></b>Sensor data</button></div>
      </div>
    </div>
    <aside class="panel" id="panel" aria-live="polite"></aside>
  </div>
  <div class="x-stats" id="stats"></div>
</div>

<section id="design"><div class="wrap">
  <h2>Design and diagrams</h2>
  <p class="lede">Everything electrical lives in one waterproof box between the pontoons, so a board can be swapped on the dock. One CAN bus links the computer, the main board and the mechanism board.</p>

  <div class="feature">
    <figure>
      <div class="frame"><img src="/roboboat2027/electronics/diagram.jpg" alt="Connection diagram of the boat's electronic components: batteries, power boards, main STM32 board, Jetson, ESCs, thrusters and sensors." id="diag"><button class="expand" id="open">Expand ↗</button></div>
      <figcaption>Connection diagram of the USV electronics (TDR 2025, Fig. 3).</figcaption>
    </figure>
    <div class="wwar">
      <h3>Boat 1 wiring</h3>
      <div><b>What</b><p>Two 14.8 V packs feed two power-distribution boards and two LM2596 5 V buck converters. The STM32 main board drives four ESCs; the Jetson runs ROS 2.</p></div>
      <div><b>Why</b><p>Each board does one job, and each can be unplugged and replaced without touching the rest.</p></div>
      <div><b>Alternative</b><p><span class="pending">[PENDING: what other layout was considered]</span></p></div>
      <div><b>Result</b><p>Thruster control over CAN and every sensor checked in dry and in-water tests.</p></div>
    </div>
  </div>

  <div class="feature flip" id="pcbsec">
    <figure>
      <div class="pcbstage" id="pcbstage" data-view="3d">
        <canvas id="pcbc" aria-label="3D model of the mechanism PCB. Drag to rotate."></canvas>
        <div class="pins" id="pcbpins"></div>
        <img class="layer" data-for="top" src="/roboboat2027/electronics/pcb-top.svg" alt="Top copper layer of the mechanism PCB, in red, with silkscreen labels.">
        <svg class="path" id="ppath" viewBox="4.500 2.370 101.925 101.689" aria-label="Simplified power path drawn over the top copper"></svg>
        <img class="layer" data-for="bottom" src="/roboboat2027/electronics/pcb-bottom.svg" alt="Bottom copper layer of the mechanism PCB, in blue, seen from below.">
        <div class="load" id="pcbload">Loading board…</div>
      </div>
      <div class="tools pcbtools" id="pcbviews"><button data-v="3d" aria-pressed="true">3D</button><button data-v="top" aria-pressed="false">Top copper</button><button data-v="bottom" aria-pressed="false">Bottom copper</button><button data-v="path" aria-pressed="false">Power path</button><button id="inboat">See it in the boat ↑</button></div>
      <div class="pathkey" id="pathkey"><span><b style="background:var(--pow)"></b>Battery 14.8 V</span><span><b style="background:var(--can)"></b>3.3 V logic</span><span><b style="background:var(--data)"></b>5 V</span><span><b style="background:var(--fail)"></b>Motor drive</span><span>Simplified route over the real copper, not a current simulation.</span></div>
      <div class="pcbinfo" id="pcbinfo"></div>
      <figcaption>Mechanism PCB RevA, exported from the team's KiCad project. 3 fuse clips and the reset button have no 3D model in the library yet.</figcaption>
    </figure>
    <div class="wwar">
      <h3>Mechanism PCB</h3>
      <div><b>What</b><p>Drives the water pump, a waterproof motor and a NEMA 23 stepper; takes deploy commands over CAN and reports back when the object is out.</p></div>
      <div><b>Why</b><p>The phenolic boards used in 2024 kept losing jumper connections. A real PCB with Molex connectors fixed that.</p></div>
      <div><b>Alternative</b><p>Phenolic perfboard with jumpers, the 2024 approach.</p></div>
      <div><b>Result</b><p>Tested on its own, then integrated on the boat's shared power supply.</p></div>
    </div>
  </div>

  <h3 style="margin-top:56px">Boat 2: architecture in design</h3>
  <p class="lede" style="margin:8px 0 0">Sketch by the electronics team for the second 2027 boat, rebuilt from the whiteboard. One microcontroller collects position, heading and hydrophone data and passes it to the Jetson; the Jetson sends thrust back.</p>
  <div class="flow">
    <p class="fstep"><span>1</span>Sensors send their readings</p>
    <div class="col" id="ins"></div>
    <div class="fconn" aria-hidden="true"><i></i><span>UART · SPI · ADC</span></div>
    <p class="fstep"><span>2</span>One board gathers everything</p>
    <div class="mcu"><b>Microcontroller</b><small>2 PWM · 3 UART · ADC · 4 SPI pins<br>Leading option: STM32G474</small></div>
    <div class="fconn split" aria-hidden="true"><i></i><i></i></div>
    <p class="fstep"><span>3</span>Moves the boat, updates the Jetson</p>
    <div class="col" id="outs"></div>
    <p class="floop">↻ The Jetson decides and sends thrust back to the microcontroller.</p>
  </div>
  <div class="qs"><span>Open: where is hydrophone data processed?</span><span>Open: CAN or UART to the Jetson?</span><span>Pingers at 25–40 kHz, so sample at 80 kHz or more</span></div>

  <table>
    <thead><tr><th>Requirement</th><th><span class="pre">STM32</span>G474</th><th><span class="pre">STM32</span>F405</th><th><span class="pre">STM32</span>F446</th></tr></thead>
    <tbody id="mcus"></tbody>
  </table>
</div></section>

<section id="components"><div class="wrap">
  <h2>Components and specs</h2>
  <p class="lede">Tap a card to find the part on the boat.</p>
  <p class="swipe">Swipe for more →</p>
  <div class="cards" id="cards"></div>
</div></section>

<section id="tests"><div class="wrap">
  <h2>Tests and results</h2>
  <p class="lede">From the 8 Dec 2026 field day and the 2025 Technical Design Report. Older dates still need to come from the team.</p>
  <div class="filters" id="filters"></div>
  <ul class="log" id="log"></ul>
</div></section>

<section id="failures"><div class="wrap">
  <span class="eyebrow">Failure log</span>
  <h2>What broke, and what we changed</h2>
  <p class="lede">Each failure uses the five fields the team already logs in <span style="font-family:var(--mono)">logs.xlsx</span>: date, problem, solution, how and notes. "Show on boat" lights up where it happened.</p>
  <div class="fcount" id="fcount"></div>
  <div id="incidents"></div>
  <h3 style="margin-top:46px">Prevented by design</h3>
  <p class="lede" style="margin:8px 0 18px">Failures the boards are built never to have. From the draft web text for the main board and power system.</p>
  <p class="swipe">Swipe for more →</p>
  <div class="guards" id="guards"></div>
</div></section>

<section id="gallery"><div class="wrap">
  <h2>Gallery</h2>
  <p class="lede">Field day at Presa La Boca, 8 Dec 2026, then photos from the TDR. <span class="pending">[PENDING: bench photos of the PCBs]</span></p>
  <div class="gal" id="gal"></div>
  <div class="galnav"><button id="prev" aria-label="Previous photo">‹</button><button id="next" aria-label="Next photo">›</button><span id="gcount"></span></div>

</div></section>
<dialog id="dlg"><img src="/roboboat2027/electronics/diagram.jpg" alt="Connection diagram of the boat's electronic components, enlarged."><button id="close">Close</button></dialog>
`;
