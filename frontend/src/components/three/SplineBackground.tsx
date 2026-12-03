import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  MeshDistortMaterial,
  MeshTransmissionMaterial,
} from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

/**
 * Full-screen ambient background in the "Spline" idiom: soft, glossy, iridescent
 * 3D forms that gently react to the pointer. It's the signature look of Spline
 * component scenes, rebuilt in our neon palette with no external dependency and
 * no watermark.
 *
 * How the Spline "glossy blob" look is achieved:
 *   - A studio environment is assembled from a few coloured `Lightformer`s and
 *     baked into an env map locally (no network HDR). Metallic / transmissive
 *     materials reflect those coloured panels, producing the smooth iridescent
 *     sheen Spline scenes are known for.
 *   - `MeshDistortMaterial` slowly warps the hero blob so highlights crawl over
 *     it. `Float` gives everything a weightless bob.
 *
 * Performance: this runs on every page, so it is deliberately lean — ~6 meshes,
 * DPR capped, and the rAF loop pauses when the tab is hidden (see Wrapper).
 */

// A shared pointer tracked off `window` (not the canvas) so the wrapper can stay
// pointer-events:none and never intercept clicks meant for the UI above it.
const pointer = new THREE.Vector2(0, 0);
if (typeof window !== "undefined") {
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  });
}

/** A single glossy floating accent shape. */
function Blob({
  position,
  color,
  scale = 1,
  speed = 1,
  distort = 0.3,
}: {
  position: [number, number, number];
  color: string;
  scale?: number;
  speed?: number;
  distort?: number;
}) {
  return (
    <Float speed={speed * 1.4} rotationIntensity={0.6} floatIntensity={1.2}>
      <mesh position={position} scale={scale}>
        <icosahedronGeometry args={[1, 12]} />
        <MeshDistortMaterial
          color={color}
          envMapIntensity={1.1}
          metalness={0.9}
          roughness={0.12}
          distort={distort}
          speed={speed}
          clearcoat={1}
        />
      </mesh>
    </Float>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!group.current) return;
    // Whole scene eases toward the pointer for parallax depth.
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      pointer.x * 0.35,
      2.5,
      delta,
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -pointer.y * 0.25,
      2.5,
      delta,
    );
    // Subtle camera dolly so parallax feels volumetric.
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, pointer.x * 0.6, 2, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, pointer.y * 0.4, 2, delta);
    state.camera.lookAt(0, 0, 0);
  });
  return <group ref={group}>{children}</group>;
}

export default function SplineBackground() {
  return (
    <Canvas
      camera={{ position: [0, 0, 9], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
    >
      {/* Depth fade into the deep-space base colour */}
      <fog attach="fog" args={["#050816", 9, 19]} />
      <ambientLight intensity={0.4} />

      <Rig>
        {/* Hero glass blob — big, central, transmissive so it refracts the
            coloured environment like frosted acrylic (classic Spline material). */}
        <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.8}>
          <mesh position={[0, 0, 0]} scale={2.6}>
            <icosahedronGeometry args={[1, 24]} />
            <MeshTransmissionMaterial
              transmission={1}
              thickness={1.4}
              roughness={0.12}
              chromaticAberration={0.35}
              anisotropy={0.3}
              distortion={0.3}
              distortionScale={0.4}
              temporalDistortion={0.1}
              iridescence={1}
              iridescenceIOR={1.3}
              color="#8ea0ff"
              attenuationColor="#7c3aed"
              attenuationDistance={2}
            />
          </mesh>
        </Float>

        {/* Glossy metallic accent blobs at varying depths */}
        <Blob position={[-4.2, 1.6, -2]} color="#22d3ee" scale={1.1} speed={1.1} />
        <Blob position={[4.4, -1.4, -1.5]} color="#ec2c9c" scale={1.35} speed={0.9} distort={0.4} />
        <Blob position={[3.2, 2.4, -3.5]} color="#4d7cff" scale={0.8} speed={1.3} />
        <Blob position={[-3.6, -2.2, -3]} color="#7c3aed" scale={0.95} speed={1.0} distort={0.45} />
        <Blob position={[0.4, -3.2, -2.5]} color="#7df9ff" scale={0.6} speed={1.5} />
      </Rig>

      {/* Studio lighting assembled from coloured panels → baked to an env map
          locally (no external HDR). This is what gives the iridescent reflections. */}
      <Environment resolution={256}>
        <group rotation={[0, 0, 1]}>
          <Lightformer intensity={2.2} position={[0, 4, -6]} scale={[10, 10, 1]} color="#ffffff" />
          <Lightformer intensity={3} position={[-5, 1, -4]} scale={[6, 6, 1]} color="#22d3ee" />
          <Lightformer intensity={3} position={[5, -1, -4]} scale={[6, 6, 1]} color="#ec2c9c" />
          <Lightformer intensity={2} position={[0, -5, -3]} scale={[8, 4, 1]} color="#4d7cff" />
          <Lightformer intensity={1.6} form="ring" position={[0, 0, 5]} scale={[4, 4, 1]} color="#7c3aed" />
        </group>
      </Environment>
    </Canvas>
  );
}
