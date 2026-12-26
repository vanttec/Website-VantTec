// Content for the Electronics showcase (components/roboboat2027/electronics).
// Same rule as boats.js: content lives here, never in the component. Text in
// [PENDING: …] is shown in orange until the electronics team sends it.
// Sources: TDR 2025, the electronics draft web text, the team's KiCad project
// and the 8 Dec 2026 field day at Presa La Boca.

export const DIR = '/roboboat2027/electronics';
export const MODELS = { boat: `${DIR}/boat.glb`, pcb: `${DIR}/mechanism-pcb-revA.glb` };

export const PARTS=[
 {id:'mech',label:'Mechanism PCB',nodes:['__mechpcb'],kick:'Custom PCB · RevA',name:'Object and water delivery mechanism PCB',model:['real','Exported from the team\'s KiCad project (RevA, 2024)'],
  role:'Drives the water pump, the waterproof motor and the NEMA 23 stepper. Takes deploy commands over CAN and confirms when the object is out. Scroll down to open it on its own.',
  specs:[['MCU','STM32L431RCTx, 16 MHz crystal'],['Drivers','2 H-bridges (IRF540 + IRF9540N)'],['Stepper','TMC2208 socket for NEMA 23'],['CAN','MAX33040E transceiver'],['Supplies','R-78E 3.3 V and 5 V, L78L12'],['Power in','XT60 + polyfuse']],
  buses:[['CAN','can'],['I²C','data'],['UART','data'],['Power','pow']]},
 {id:'main',label:'Main board',nodes:['vanttec-stm-revb-pcb'],kick:'Custom PCB',model:['ph','The CAD has a flat green plate here. Needs the Rev B KiCad files to show the real board.'],name:'STM32 main board · Rev B',
  role:'The boat\'s low-level brain. Reads the radio, talks CAN with the computer and turns thrust commands into PWM for every ESC.',
  specs:[['MCU','STM32F405RGT6, 16 MHz crystal'],['Power in','Battery → polyfuse → R-78E3.3 (3.3 V)'],['PWM','PCA9685, 16 ch: 8 ESC + 8 servo'],['CAN','TCAN330G transceiver'],['Radio','SBUS from FrSky X8R'],['Watch','Battery temperature (NTC)']],
  buses:[['CAN','can'],['PWM','pwm'],['I²C','data'],['SBUS','data']]},
 {id:'jetson',label:'Computer',nodes:['jetson_tx2'],kick:'Onboard computer',model:['real','Manufacturer model of the Jetson TX2. The Orin Nano model is still missing.'],name:'NVIDIA Jetson Orin Nano',
  role:'Runs the ROS 2 stack: perception, missions and control. Replaced the Jetson TX2, which the CAD still shows.',
  specs:[['Before','Jetson TX2'],['Runs','ROS 2 (C++)'],['Sends','Thrust commands over CAN'],['Reads','LiDAR, ZED2, Ellipse-D']],
  buses:[['CAN','can'],['Sensor data','data']]},
 {id:'esc',label:'ESCs',nodes:['BESC30'],kick:'Motor drivers',model:['real','Blue Robotics model of the Basic ESC (BESC30-R3).'],name:'Blue Robotics Basic ESC × 4',
  role:'Each one takes a PWM pulse from the main board and turns battery power into three-phase current for one thruster.',
  specs:[['Count','4'],['Command','PWM from main board'],['Drives','T200 thrusters']],
  buses:[['PWM','pwm'],['Power','pow']]},
 {id:'thr',label:'Thrusters',nodes:['T200-THRUSTER'],kick:'Propulsion',model:['real','Blue Robotics model of the T200.'],name:'Blue Robotics T200 × 4',
  role:'Four thrusters give the boat surge, sway and yaw. The mounts let a propeller come off in minutes.',
  specs:[['Count','4'],['Driven by','Basic ESC'],['Max thrust','[PENDING: from mechanics]']],
  buses:[['Motor phases','pwm']]},
 {id:'bat',label:'Batteries',nodes:['pilasbur','roboatpilap'],kick:'Power',model:['ph','The CAD uses simple blocks. Needs the Blue Robotics battery model.'],name:'2 × 14.8 V Blue Robotics packs',
  role:'Two 4S packs power everything on board. The battery safety file covers charge, discharge and storage limits.',
  specs:[['Voltage','14.8 V nominal (4S)'],['Safety doc pack','18 Ah · 266 Wh · 4S6P'],['Max current','90 A cont. · 132 A burst (10 s)'],['Min safe','12 V (3.0 V/cell)'],['Connector','XT90'],['2027 pack','[PENDING: confirm model]']],
  buses:[['Power','pow']]},
 {id:'kill',label:'Kill switch',nodes:['killswitch_pcb'],kick:'Safety',model:['ph','The CAD has flat plates here. Needs the kill-switch board files.'],name:'Kill-switch boards',
  role:'Cuts thruster power from a button on the box or from a remote line. It drives the power relays on the distribution board, so the motors lose power no matter what the software does.',
  specs:[['Triggers','Button SW1 + remote line REMOTE_KS'],['Switch','AO3400A MOSFET'],['Isolation','ILD74 optocoupler from the Jetson'],['Acts on','3 power relays on the distribution board'],['Shows','Status LED'],['Boards in CAD','3']],
  buses:[['Power','pow']]},
 {id:'imu',label:'IMU + GNSS',nodes:['ELLIPSE-D'],kick:'Navigation sensor',model:['real','SBG Systems model of the Ellipse-D.'],name:'SBG Systems Ellipse2-D',
  role:'Gives position, heading and attitude from an IMU plus GNSS and RTK antennas. Every controller depends on it.',
  specs:[['Gives','Position · heading · attitude'],['Antennas','GNSS + RTK'],['Feeds','Jetson']],
  buses:[['Sensor data','data']]},
 {id:'lidar',label:'LiDAR',nodes:['VLP-16'],kick:'Perception sensor',model:['real','Velodyne envelope model of the VLP-16 (outer shape only).'],name:'Velodyne VLP-16',
  role:'Builds the 3D point cloud used for obstacle clustering and LIO-SAM mapping, fused with the camera to classify buoys.',
  specs:[['Channels','16'],['Used for','Obstacles, mapping'],['Feeds','Jetson']],
  buses:[['Sensor data','data']]},
 {id:'cam',label:'Stereo camera',nodes:['ZED-1'],kick:'Perception sensor',model:['real','Stereolabs model of the ZED camera.'],name:'Stereo Labs ZED 2',
  role:'Gives color and depth so the vision stack can tell a red buoy from a green one. Sits on a stabilized mount.',
  specs:[['Type','Stereo, depth'],['Used for','Detection, color'],['Feeds','Jetson']],
  buses:[['Sensor data','data']]},
 {id:'box',label:'Electronics box',nodes:['box_bien','box_tapa_bien','caja_assembly'],kick:'Enclosure',model:['real','Team CAD (SolidWorks).'],name:'Waterproof electronics box',
  role:'Holds every board between the pontoons. Designed so the lid comes off and boards swap on the dock.',
  specs:[['Rating','[PENDING: IP rating]'],['Holds','Jetson, PCBs, ESCs, batteries']],
  buses:[]}
];
// Cards with no part in the CAD yet.
export const EXTRA=[
 {kick:'Power',name:'Power distribution',role:'Two distribution PCBs: 8 motor outputs and 2 auxiliary outputs, each with its own fuse, 3 power relays on the e-stop line, and a 5 V buck for peripherals.'},
 {kick:'Links',name:'Who talks to whom',role:'CAN: main board ↔ Jetson. USB: Jetson ↔ IMU and ZED2. Ethernet: LiDAR ↔ Jetson. SBUS: X8R receiver → main board.'},
 {kick:'Comms',name:'Radios',role:'FrSky X8R receiver for manual / auto mode, an XBee link and a Holybro telemetry radio, upgraded for longer range.'}
];
export const FLOWS=[['main','mech','can'],['bat','mech','pow'],['bat','main','pow'],['bat','esc','pow'],['kill','esc','pow'],['jetson','main','can'],['main','esc','pwm'],['esc','thr','pwm'],['lidar','jetson','data'],['cam','jetson','data'],['imu','jetson','data']];
export const STATS=[['4','T200 thrusters'],['14.8 V','battery bus, two packs'],['16','PWM channels on the main board'],['1','CAN bus linking the boards']];
export const INS=[['GPS','UART','u-blox NEO-M9N, in evaluation','NEO-M9N, position'],['IMU','SPI','BNO085, in evaluation','BNO085, heading'],['Hydro\u00ADphones','3 × ADC','Filters and amplification first','Hear the pingers']];
export const OUTS=[['ESCs → thrusters','PWM','1000–2000 µs pulses to 2 ESCs','Pulses set each thruster’s speed'],['Jetson','UART','Sends GPS, heading, hydrophones; gets thrust','Gets all sensor data']];
export const MCUS=[['CPU (Cortex-M4F)','170 MHz','168 MHz','180 MHz'],['ADC','5 × 12-bit, 4 Msps','3 × 12-bit, 2.4 Msps','3 × 12-bit, 2.4 Msps'],['Hydrophones at once','4','3','3'],['CAN','3 × FDCAN','2 × CAN 2.0','2 × CAN 2.0'],['Op-amps inside','6','None','None'],['CORDIC / FMAC','Yes','No','No']];
export const TESTS=[
 ['Field day at Presa La Boca','Boat launched from the dock with the RC remote and e-stop; wiring work inside the electronics box on site. <span class="pending">[PENDING: results from the team]</span>','logged','Electronics','08 DEC 2026'],
 ['Thruster control over CAN','Dry run: every thruster spins the right way on command.','passed','Electronics'],
 ['Mechanism PCBs','Each board tested alone, then together on the shared supply.','passed','Electronics'],
 ['In-water sensor check, Centro de Alto Rendimiento pool','Pontoons sealed; LiDAR, IMU, GNSS, XBee, RTK, X8R and ZED2 all working.','passed','Electronics'],
 ['LiDAR + IMU dry test','LIO-SAM map built from LiDAR and inertial data.','passed','Vision'],
 ['2024 phenolic mechanism boards','Jumper connections came loose during competition.','failed','Electronics'],
 ['Boat 2 microcontroller choice','Comparing STM32G474, F405 and F446 against the sensor list.','progress','Electronics']
];
// Failure log. Same columns as the team's logs.xlsx (Date, Problem, Solution, How, Notes) plus status and the part it happened on.
export const INCIDENTS=[
 {date:'RoboBoat 2024',area:'Mechanism boards',part:'mech',status:'fixed',
  problem:['Jumper wires kept coming loose','The water-delivery and object mechanisms ran on phenolic perfboards. Their jumper connections disconnected again and again.'],
  solution:['Our own PCB, with locking connectors','We designed, manufactured and soldered the mechanism PCB (RevA). Molex Micro-Fit connectors lock where the jumpers used to slip.'],
  before:null,beforeNote:'[PENDING: photo of the 2024 phenolic boards]',after:`${DIR}/pcb-mech.jpg`,
  how:'Designed in KiCad. Each board was tested on its own, then all of them together on the shared power supply.',notes:'Source: TDR 2025, Electronics Design Strategy.',link:['#pcbsec','Open the PCB']},
 {date:'RoboBoat 2024',area:'Radio link',part:'box',status:'fixed',
  problem:['Manual control needed more range','Teleoperation was limited by the range of the radio modules.'],
  solution:['Longer-range radio modules','New RF modules with a wider range went into the radio subsystem, next to the FrSky X8R receiver.'],
  how:'[PENDING: which modules and the range gained]',notes:'Source: TDR 2025. The TDR names the upgrade, not a measured range.'},
 {date:'[PENDING: date]',area:'Mechanism firmware',part:'mech',status:'open',
  problem:['First mechanism firmware marked as failed','The team archive keeps the first mechanism-board code as "failed" (v_tec_s_iv_mech).'],
  solution:['[PENDING: what replaced it]',''],
  how:'[PENDING: what failed and how it was found]',notes:'Source: Organización de información.docx.'},
 {date:'08 DEC 2026',area:'Electronics box',part:'box',status:'review',
  problem:['[PENDING: what needed fixing on the dock]','At the Presa La Boca field day the team opened the box and soldered on site before launch.'],
  solution:['[PENDING: fix]',''],before:`${DIR}/presa-wiring.jpg`,
  how:'[PENDING]',notes:'Photo from the 8 Dec 2026 field day.'}
];
export const GUARDS=[
 ['CAN bus drops off','External 16 MHz crystal','The internal oscillator drifts with temperature and can throw UART, SPI and CAN out of time until the bus disconnects.','Main board · Y1'],
 ['Thrusters twitch at boot','Pull-downs on every ESC line','4.7 kΩ resistors hold each PWM line low while the board starts, so noise can\'t move a motor.','Main board · PWM_1–8'],
 ['A short takes out everything','Fuses on every channel','8 motor and 2 auxiliary outputs each have a fuse, and the main board input has a polyfuse that resets itself.','Power board · F1'],
 ['Power side damages the Jetson','Optocoupler on the remote kill line','The ILD74 keeps the Jetson\'s logic electrically apart from the power circuit.','Kill switch · ILD74'],
 ['Static kills the CAN transceiver','ESD suppressor on CAN','A NUP2105L diode clamps electrostatic discharges on CANH and CANL.','Main board · J5'],
 ['Battery sense fries the MCU','Divider plus Zener','The divider never passes 3.3 V, and a 3.9 V Zener sends any excess to ground.','Main board · R10, R11'],
 ['Motors won\'t stop','Hardware stop on all PWM','The PCA9685 OE pin switches every output off at once, without rewriting registers.','Main board · PCA9685'],
 ['Battery overheats unseen','Temperature on a thermistor','An NTC (TH1) gives a Battery_temp signal the firmware watches all the time.','Main board · TH1']
];
export const GAL=[[`${DIR}/presa-water.jpg`,'The boat on the water at Presa La Boca, 8 Dec 2026.'],[`${DIR}/presa-launch.jpg`,'Launching from the dock, 8 Dec 2026.'],[`${DIR}/presa-dock.jpg`,'Electronics box on deck: antenna, LiDAR and RC remote, 8 Dec 2026.'],[`${DIR}/presa-estop.jpg`,'Checking the e-stop on the box before launch, 8 Dec 2026.'],[`${DIR}/presa-wiring.jpg`,'Wiring work inside the box on the dock, 8 Dec 2026.'],[`${DIR}/test-car.jpg`,'In-water test at the Centro de Alto Rendimiento pool.'],[`${DIR}/test-wellness.jpg`,'In-water test at the Wellness Center pool.'],[`${DIR}/test-presa.jpg`,'Testing modules and algorithms at Presa La Boca.'],[`${DIR}/pcb-mech.jpg`,'Mechanism PCB render.']];
export const SUMMARY={kicker:'Area summary',title:'Power, boards and wiring',
 body:'Electronics takes power from two 14.8 V packs and turns the computer\'s decisions into thrust. A custom STM32 board drives four ESCs and talks CAN with the Jetson and the mechanism board; sensors feed the Jetson directly.',
 hint:'Tap a yellow dot on the boat, or turn on <b>Show wiring</b> to see how power and data move.'};
// Mechanism PCB hotspots: [refs, KiCad x mm, KiCad y mm, name, what it does]
export const HOT=[
 ['U1',92.2,83.07,'STM32L431','Microcontroller. Runs the mechanism logic and listens on CAN.'],
 ['IC1',102.36,70.12,'CAN transceiver','MAX33040E. Connects the board to the boat\'s CAN bus.'],
 ['U8',118.8,69.6,'Level shifter','TXB0104. Turns 3.3 V logic into 5 V for outside modules.'],
 ['U2',124.9,80,'3.3 V supply','RECOM R-78E3.3 switching regulator.'],
 ['U3',124.7,108.1,'5 V supply','RECOM R-78E5.0 switching regulator.'],
 ['BT1',147.7,94.9,'Battery input','XT60 connector, protected by the F1 polyfuse.'],
 ['Q3 Q5 U4 U6',150.7,69,'H-bridge 1','IRF540 and IRF9540N MOSFETs. One of the two H-bridges for the pump and the waterproof motor.'],
 ['Q4 Q6 U5 U7',150.7,121,'H-bridge 2','The second H-bridge, same MOSFET pair.'],
 ['J12 J13',129.8,135.5,'TMC2208 socket','Plug-in stepper driver for the NEMA 23.'],
 ['J2',87.9,71.4,'Debug header','SWD pins for flashing with an ST-LINK.'],
 ['J4–J11',149.06,54.7,'Molex Micro-Fit','Locking connectors that replaced the loose jumpers of 2024.']
];
