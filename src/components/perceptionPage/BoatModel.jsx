import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, ContactShadows, Center } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";

const MODEL_URL = "/boat/vtec_s4.gltf";

const Boat = ({ spin }) => {
  const { scene } = useGLTF(MODEL_URL);
  const ref = useRef();
  useFrame((_, delta) => {
    if (spin && ref.current) ref.current.rotation.y += delta * 0.25;
  });
  return (
    <group ref={ref} rotation={[0, -0.6, 0]}>
      <Center>
        <primitive object={scene} scale={5} />
      </Center>
    </group>
  );
};

// The VTEC S-IV model on a white background, turning slowly.
const BoatModel = () => {
  const reduce = useReducedMotion();
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [20, 9, 20], fov: 15, near: 0.1, far: 200 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[8, 12, 6]} intensity={2.2} />
      <directionalLight position={[-6, 4, -8]} intensity={0.8} />
      <Suspense fallback={null}>
        <Boat spin={!reduce} />
        <ContactShadows position={[0, -0.6, 0]} opacity={0.35} scale={14} blur={2.6} far={4} />
      </Suspense>
    </Canvas>
  );
};

useGLTF.preload(MODEL_URL);

export default BoatModel;
