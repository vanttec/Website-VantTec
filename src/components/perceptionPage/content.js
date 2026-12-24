import lidarPhoto from "../../assets/perception/real/lidar.webp";
import lidarVideo from "../../assets/perception/real/lidar.mp4";
import cameraPhoto from "../../assets/perception/real/camera.webp";
import cameraVideo from "../../assets/perception/real/camera.mp4";
import insPhoto from "../../assets/perception/real/ins.webp";
import insVideo from "../../assets/perception/real/ins.mp4";
import fusionPhoto from "../../assets/perception/real/fusion.webp";
import fusionVideo from "../../assets/perception/real/fusion.mp4";

// Text of the USV perception page. Every claim here comes from the vanttec_usv repo
// (src/visionsystemx README, SIM_VISION.md and config/).

export const DOCS_URL =
  "https://vanttec-documentation.readthedocs.io/en/latest/usv_documentation.html";
export const CALIBRATION_DOCS_URL =
  "https://vanttec-documentation.readthedocs.io/en/latest/usv/usv_software/usv_software_perception/usv_software_perception_lidar_camera_calibration.html";

// The overview keeps the /Boat/perception route until the team approves it.
// Then the overview moves to /Boat, and the perception page moves to
// /Boat/perception. Until then, the perception page is here.
export const PERCEPTION_PAGE = "/Boat/perception/details";

export const hero = {
  name: "V-TEC S-IV",
};

// The overview under the hero, beside the team's 2026 RoboBoat video. This
// page is now the overview of the whole boat project, so the text speaks for
// the whole boat, not only for its vision.
export const overview = {
  text: "The V-TEC S-IV is our autonomous boat. Students at Tec de Monterrey build its hull and its electronics, and write the software that lets it see the buoys, plan a route, and finish each RoboBoat mission with no one at the controls. (TODO)",
  videoId: "sU8FpylVm00",
  videoTitle: "Introduction Video 2026 Vanttec - Roboboat 2026",
  caption: "Watch the video",
};

// The top of the perception page.
export const perceptionHeader = {
  back: { label: "V-TEC S-IV overview", to: "/Boat/perception" },
  eyebrow: "V-TEC S-IV",
  title: "Perception",
  text: "How the boat sees the water: a camera, a 16-channel LiDAR, and a neural network on an NVIDIA Jetson turn a lake full of buoys into a map that the boat can plan on.",
};

// The perception section of the overview. It follows the layout and the
// behavior of the "Seeing the road in multiple dimensions" section of the
// Waymo Driver page, with the boat seen from above in place of the car. The
// boat has no radar, and the INS takes its place: the INS puts each detection
// on the global map. One tab per sensor: the tab sets the sensor around the
// boat, its text, and the wide view of what it sees.
export const perceptionSection = {
  title: "Three sensors, one picture of the course. (TODO)",
  text: "The LiDAR, the camera, and the INS work with the onboard computer as one system. Together they tell the boat what is around it, how far away each object is, and where the boat itself is, by day or by night. (TODO)",
  sensors: [
    {
      id: "lidar",
      name: "LiDAR",
      text: "A Velodyne VLP-16 spins on the mast and sends laser pulses all around the boat. It measures how long each pulse takes to come back, so every object gets a distance. A LiDAR point has no color, so the LiDAR alone cannot tell a red buoy from a green one.",
      view: { photo: lidarPhoto, video: lidarVideo, kind: "camera", stage: "points", alt: "A Velodyne VLP-16 scan: every point has a distance but no color" },
    },
    {
      id: "camera",
      name: "Camera",
      text: "A Logitech C920 looks ahead of the boat at 1280 × 720. The camera sees the colors and the shapes of the buoys, but a single image cannot tell how far away they are.",
      view: { photo: cameraPhoto, video: cameraVideo, kind: "camera", stage: "camera", alt: "The boat camera at Presa de la Boca, with a YOLO box on each pole" },
    },
    {
      id: "ins",
      name: "INS",
      text: "An SBG Ellipse-2D combines two GNSS antennas with an inertial sensor. It gives the position and the heading of the boat many times each second, so every buoy that the boat detects goes to its correct place on the global map.",
      view: { photo: insPhoto, video: insVideo, kind: "map", alt: "The INS position over 10 minutes, with the boat tied to the dock" },
    },
    {
      id: "compute",
      name: "Fusion",
      text: "An NVIDIA Jetson runs a YOLO model on every frame and finds eight classes of buoys and markers. It joins each box with the LiDAR points inside it, so each buoy gets both its class and its distance.",
      view: { photo: fusionPhoto, video: fusionVideo, kind: "camera", stage: "range", alt: "A YOLO box on a green pole, with the LiDAR points inside it" },
    },
  ],
  more: { label: "Explore how the boat sees the course (TODO)", to: PERCEPTION_PAGE },
};

export const pipeline = {
  eyebrow: "The pipeline",
  title: "From camera to decision",
  text: "Each stage is one ROS 2 node, and each node publishes one topic for the next. Scroll to follow a single frame through the stack.",
  stages: [
    {
      id: "camera",
      step: "01",
      title: "The camera sees the course",
      node: "usb_cam",
      topic: "/bebblebrox/video",
      text: "A Logitech C920 streams the course at 1280 × 720. The stack also supports a ZED stereo camera. At this point, the frame is only pixels: no buoys, no distances.",
    },
    {
      id: "detect",
      step: "02",
      title: "YOLO finds every object",
      node: "yolo",
      topic: "/yolo/detections",
      text: "A YOLO26s model runs on TensorRT on the Jetson. It finds eight classes of buoys, poles, and markers, each with a box and a confidence. The image queue holds one frame, so the detector always works on the newest image.",
    },
    {
      id: "range",
      step: "03",
      title: "The LiDAR measures each distance",
      node: "lidar_bbox_range_node",
      topic: "/bebblebrox/objects/yolo",
      text: "A camera cannot measure distance by itself. A Velodyne VLP-16 projects its points onto the image, and the node takes the points inside each box. Their distance becomes the range of the object.",
    },
    {
      id: "remember",
      step: "04",
      title: "The register remembers the course",
      node: "global_obstacle_register_node",
      topic: "/obj_list_global",
      text: "A buoy leaves the view when the boat turns. The register keeps every object on a global map and votes on its color over many frames. The missions get one stable list of the course, not a new guess every frame.",
    },
    {
      id: "decide",
      step: "05",
      title: "The planner decides the route",
      node: "a_star_planner_node",
      topic: "/usv/planning/path",
      text: "The mission handler reads the map and chooses the next goal. An A* planner draws a route around the obstacles, and the waypoint handler smooths it into a path for the controllers.",
    },
  ],
};

// Order and names match config/yolo_models.yaml. The index is the label of each class.
export const classes = {
  title: "One model, eight classes",
  text: "Our CORE model is trained on the objects of a RoboBoat course. The class list in yolo_models.yaml is the single source of truth, and a test checks that the ranging node uses the same labels.",
  items: [
    { name: "black_buoy", kind: "buoy", color: "#2A2A33" },
    { name: "blue_buoy", kind: "buoy", color: "#3B82F6" },
    { name: "course_marker", kind: "marker", color: "#F59E0B" },
    { name: "green_buoy", kind: "buoy", color: "#30C77B" },
    { name: "green_pole", kind: "pole", color: "#30C77B" },
    { name: "red_buoy", kind: "buoy", color: "#E5484D" },
    { name: "red_pole", kind: "pole", color: "#E5484D" },
    { name: "yellow_buoy", kind: "buoy", color: "#F5C542" },
  ],
};

export const calibration = {
  title: "Every LiDAR point on the correct pixel",
  text: "Ranging only works if the LiDAR and the camera agree on where each point is. We collect pairs of images and point clouds, solve for the transform between the two sensors, and store it in fusion.yaml. Drag the slider to compare a frame before and after calibration.",
  before: "Before calibration",
  after: "After calibration",
  link: "Read the calibration guide",
};

export const simulation = {
  title: "Bad days, on purpose",
  text: "The vanttec_usv_gz simulator runs the real stack on Gazebo, with waves. A degrader node adds the problems of a real lake to the camera and the LiDAR, and a detector model adds the errors of a real network. Three profiles set how hard the day is.",
  profiles: [
    {
      id: "ideal",
      label: "Ideal",
      text: "Perfect sensors and a perfect detector. Use it to test the mission logic alone.",
      stats: [
        ["Detection chance", "100 %"],
        ["Camera latency", "0 ms"],
        ["Dropped frames", "0 %"],
        ["False positives per frame", "0"],
      ],
    },
    {
      id: "real",
      label: "Real",
      text: "Values close to the boat on a normal day: some latency, a little glare, and a rare false positive.",
      stats: [
        ["Detection chance", "97 %"],
        ["Camera latency", "90 ms"],
        ["Dropped frames", "2 %"],
        ["False positives per frame", "0.05"],
      ],
    },
    {
      id: "harsh",
      label: "Harsh",
      text: "Low sun, glitter on the water, drops on the lens, and a misaligned LiDAR. If a mission passes here, it is ready for the lake.",
      stats: [
        ["Detection chance", "85 %"],
        ["Camera latency", "130 ms"],
        ["Dropped frames", "10 %"],
        ["False positives per frame", "0.4"],
      ],
    },
  ],
  note: "Values from sim_realism_<profile>.yaml in visionsystemx.",
};

export const openSource = {
  title: "Built in the open",
  text: "Our code is public. Read it, run the simulator on your own computer, or use it for your own boat.",
  repos: [
    { name: "vanttec_usv", text: "The main ROS 2 workspace of the boat: perception, localization, control, and missions.", url: "https://github.com/vanttec/vanttec_usv" },
    { name: "visionsystemx", text: "The vision stack: YOLO on TensorRT, LiDAR ranging, and the simulator tools.", url: "https://github.com/vanttec/visionsystemx" },
    { name: "vanttec_usv_gz", text: "The Gazebo simulator with wave physics, packed in Docker.", url: "https://github.com/vanttec/vanttec_usv_gz" },
    { name: "Documentation", text: "Guides for the hardware and the software of the USV.", url: DOCS_URL },
  ],
};
