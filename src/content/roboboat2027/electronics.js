// Electronics content for both boats, kept in its own file so the electronics
// lead can edit it without touching the other areas in boats.js.
// Sources: TDR 2025, the team's KiCad project (mechanism PCB RevA), the
// electronics draft web text, and the 8 Dec 2026 field day at Presa La Boca.
// Anything the team hasn't confirmed stays empty, so the page shows Pending
// (design guide §11). Never fill gaps with invented numbers.

const DIR = '/roboboat2027/electronics';

const img = (file, alt) => ({ src: `${DIR}/${file}`, alt, label: alt });
const slot = (label) => ({ src: undefined, alt: label, label });

/* ------------------------------------------------------------------ Boat 1 */

export const boat1Electronics = {
  // Show the full Electronics showcase (v4 design: 3D boat, wiring, PCB,
  // failure log, gallery) instead of the shared layout. Its content lives in
  // electronicsShowcase.js. Set to false to go back to the fields below.
  showcase: true,
  summary:
    'Electronics takes power from two 14.8 V packs and turns the computer’s decisions into thrust. A custom STM32 board drives four ESCs and talks CAN with the Jetson and the mechanism board; sensors feed the Jetson directly.',
  model: {
    src: `${DIR}/mechanism-pcb-revA.glb`,
    alt: '3D model of the object and water delivery mechanism PCB, RevA',
    label: 'Mechanism PCB · 3D',
    caption:
      'Mechanism PCB RevA, exported from the team’s KiCad project. Three fuse clips and the reset button have no 3D model in the library yet.',
  },
  features: [
    {
      title: 'One box, one CAN bus',
      body:
        'Two 14.8 V packs feed two power-distribution boards and two LM2596 5 V buck converters, all inside one waterproof box between the pontoons. One CAN bus links the Jetson, the main board and the mechanism board, so each board does one job and can be unplugged and swapped on the dock without touching the rest. Thruster control over CAN and every sensor were checked in dry and in-water tests.',
      specs: [
        { label: 'Battery', value: '2 × 14.8 V (4S)' },
        { label: '5 V rail', value: '2 × LM2596 buck' },
        { label: 'Bus', value: 'CAN' },
        { label: 'Motor drivers', value: '4 × Blue Robotics Basic ESC' },
      ],
      images: [
        img('presa-wiring.jpg', 'Wiring inside the electronics box at Presa La Boca, 8 Dec 2026'),
        img('presa-dock.jpg', 'The boat on the dock before launch, 8 Dec 2026'),
        img('presa-estop.jpg', 'E-stop and remote on the dock, 8 Dec 2026'),
      ],
      _missing: 'Which other layout was considered — from the electronics lead',
    },
    {
      title: 'STM32 main board, Rev B',
      body:
        'The boat’s low-level brain. It reads the FrSky radio, talks CAN with the computer and turns thrust commands into PWM for every ESC. A PCA9685 gives 16 PWM channels, eight for ESCs and eight for servos, and an NTC watches battery temperature.',
      specs: [
        { label: 'MCU', value: 'STM32F405RGT6' },
        { label: 'PWM', value: 'PCA9685, 16 channels' },
        { label: 'CAN', value: 'TCAN330G transceiver' },
        { label: 'Radio', value: 'SBUS from FrSky X8R' },
      ],
      images: [
        slot('Main board Rev B — top'),
        slot('Main board Rev B — in the box'),
        slot('Main board Rev B — KiCad render'),
      ],
      _missing: 'Main board Rev B photos and KiCad files — from the electronics lead',
    },
    {
      title: 'Mechanism PCB',
      body:
        'Drives the water pump, a waterproof motor and a NEMA 23 stepper; takes deploy commands over CAN and reports back when the object is out. In 2024 these mechanisms ran on phenolic perfboards whose jumper wires kept coming loose, so we designed a real PCB with locking Molex Micro-Fit connectors. It was tested on its own, then integrated on the boat’s shared supply.',
      specs: [
        { label: 'MCU', value: 'STM32L431RCTx' },
        { label: 'Drivers', value: '2 H-bridges (IRF540 + IRF9540N)' },
        { label: 'Stepper', value: 'TMC2208 for NEMA 23' },
        { label: 'CAN', value: 'MAX33040E transceiver' },
      ],
      images: [
        img('pcb-mech.jpg', 'Mechanism PCB RevA (TDR 2025, Fig. 10)'),
        slot('Mechanism PCB — on the bench'),
        slot('Mechanism PCB — mounted on the boat'),
      ],
      _missing: 'Bench and on-boat photos of the mechanism PCB',
    },
  ],
  diagram: {
    fig: 'Fig. 3',
    title: 'Connection diagram of the USV electronics',
    source: 'CIRCUIT',
    src: `${DIR}/diagram.jpg`,
    caption: 'From the 2025 Technical Design Report.',
  },
};

/** @type {import('./types').Test[]} */
export const boat1ElectronicsTests = [
  {
    date: '08 Dec 2026',
    name: 'Field day at Presa La Boca',
    result: 'Launched from the dock with the RC remote and e-stop; wiring work inside the electronics box on site.',
    area: 'electronics',
    status: 'in-progress',
  },
  {
    date: '',
    name: 'Thruster control over CAN',
    result: 'Dry run: every thruster spins the right way on command.',
    area: 'electronics',
    status: 'passed',
  },
  {
    date: '',
    name: 'Mechanism PCBs',
    result: 'Each board tested alone, then together on the shared supply.',
    area: 'electronics',
    status: 'passed',
  },
  {
    date: '',
    name: 'In-water sensor check, Centro de Alto Rendimiento pool',
    result: 'Pontoons sealed; LiDAR, IMU, GNSS, XBee, RTK, X8R and ZED2 all working.',
    area: 'electronics',
    status: 'passed',
  },
  {
    date: 'RoboBoat 2024',
    name: 'Phenolic mechanism boards',
    result: 'Jumper connections came loose during competition. Replaced by the RevA mechanism PCB with locking connectors.',
    area: 'electronics',
    status: 'failed',
  },
];

/* ------------------------------------------------------------------ Boat 2 */

export const boat2Electronics = {
  summary:
    'The second 2027 boat is still in design. One microcontroller collects position, heading and hydrophone data and passes it to the Jetson; the Jetson decides and sends thrust back.',
  features: [
    {
      title: 'One board gathers everything',
      body:
        'The GPS (UART), the IMU (SPI) and three hydrophones (ADC) all go to one microcontroller. It drives the two ESCs with 1000–2000 µs PWM pulses and sends everything to the Jetson over UART; the Jetson sends thrust commands back. Still open: whether the hydrophone data is processed on the microcontroller or on the Jetson, and whether the link to the Jetson is CAN or UART.',
      specs: [
        { label: 'GPS', value: 'u-blox NEO-M9N (UART), in evaluation' },
        { label: 'IMU', value: 'BNO085 (SPI), in evaluation' },
        { label: 'Hydrophones', value: '3 × ADC' },
        { label: 'Outputs', value: '2 PWM to ESCs · UART to Jetson' },
      ],
      images: [slot('Boat 2 architecture — whiteboard'), slot('Boat 2 block diagram')],
      _missing: 'Whiteboard photo or block diagram of the Boat 2 architecture',
    },
    {
      title: 'Choosing the microcontroller',
      body:
        'We compared the STM32G474, F405 and F446 against the sensor list. The G474 leads: it has five 4 Msps ADCs, enough to sample four hydrophones at once, three FDCAN ports, six built-in op-amps and CORDIC/FMAC hardware for filtering. The F405 and F446 reach 168 and 180 MHz but only sample three hydrophones at once and have no op-amps.',
      specs: [
        { label: 'Leading option', value: 'STM32G474 · Cortex-M4F 170 MHz' },
        { label: 'ADC', value: '5 × 12-bit, 4 Msps' },
        { label: 'CAN', value: '3 × FDCAN' },
        { label: 'Op-amps inside', value: '6' },
      ],
      images: [slot('Microcontroller comparison'), slot('Dev board on the bench')],
      _missing: 'Bench photos of the candidate microcontroller boards',
    },
    {
      title: '',
      body: '',
      specs: [],
      images: [slot('Electronics — image 1'), slot('Electronics — image 2'), slot('Electronics — image 3')],
      _missing:
        'Feature 3: title, write-up (what · why · alternative · result), key specs and photos — from the electronics lead',
    },
  ],
};

/** @type {import('./types').Test[]} */
export const boat2ElectronicsTests = [
  {
    date: '',
    name: 'Microcontroller choice',
    result: 'Comparing STM32G474, F405 and F446 against the sensor list. Pingers sit at 25–40 kHz, so sampling must reach 80 kHz or more.',
    area: 'electronics',
    status: 'in-progress',
  },
];
