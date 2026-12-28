import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import { Vector3, QuadraticBezierCurve3 } from "three";

const EDGE_COORDS = [
  [37.77, -122.41],
  [40.71, -74.0],
  [51.5, -0.12],
  [52.52, 13.4],
  [35.67, 139.65],
  [1.35, 103.82],
  [-33.86, 151.2],
  [19.07, 72.87],
  [-23.55, -46.63],
  [48.85, 2.35],
];

const latLonToVec3 = (lat, lon, radius) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
};

function GlobeScene({ scrollRef, reducedMotion }) {
  const groupRef = useRef(null);

  const { nodes, arcs } = useMemo(() => {
    const r = 1.38;
    const pts = EDGE_COORDS.map(([lat, lon]) => latLonToVec3(lat, lon, r));
    const pairs = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 7],
      [7, 5],
      [5, 4],
      [5, 6],
      [1, 8],
      [2, 9],
      [0, 4],
    ];

    const arcLines = pairs.map(([a, b]) => {
      const start = pts[a];
      const end = pts[b];
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(r * 1.24);
      const curve = new QuadraticBezierCurve3(start, mid, end);
      return curve.getPoints(24);
    });

    return { nodes: pts, arcs: arcLines };
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const scrollProgress = scrollRef?.current?.progress || 0;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.22;
    groupRef.current.rotation.x = 0.22 + scrollProgress * 0.35;
  });

  return (
    <group ref={groupRef} rotation={[0.22, 0.4, 0]}>
      {/* Low-poly wireframe sphere */}
      <mesh>
        <icosahedronGeometry args={[1.36, 2]} />
        <meshBasicMaterial color="#18181B" wireframe transparent opacity={0.18} />
      </mesh>

      {/* Inner core */}
      <mesh>
        <sphereGeometry args={[1.31, 20, 20]} />
        <meshBasicMaterial color="#E4E4E7" transparent opacity={0.45} />
      </mesh>

      {/* Connecting edge arcs */}
      {arcs.map((pts, idx) => (
        <Line
          key={idx}
          points={pts}
          color={idx % 2 === 0 ? "#9333EA" : "#CFA5F5"}
          lineWidth={1.25}
          transparent
          opacity={0.75}
        />
      ))}

      {/* Glowing deployment node markers */}
      {nodes.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.048, 10, 10]} />
          <meshBasicMaterial color={idx % 2 === 0 ? "#CFA5F5" : "#7C3AED"} />
        </mesh>
      ))}
    </group>
  );
}

const detectWebGLSupport = () => {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
};

export default function ClusterGlobe3D({ scrollRef }) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [webglSupported] = useState(detectWebGLSupport);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMqChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onMqChange);

    let observer;
    if (containerRef.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => setInView(Boolean(entry?.isIntersecting)),
        { threshold: 0.05 }
      );
      observer.observe(containerRef.current);
    }

    return () => {
      mq.removeEventListener?.("change", onMqChange);
      observer?.disconnect();
    };
  }, []);

  if (!webglSupported) {
    return (
      <div className="w-44 h-44 rounded-full border border-dashed border-black/20 flex items-center justify-center text-[11px] font-medium text-[#52525B]">
        24 Global Regions
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-[210px] sm:h-[230px] relative cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D global deployment cluster"
    >
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView && !reducedMotion ? "always" : "demand"}
        gl={{
          powerPreference: "high-performance",
          antialias: true,
          alpha: true,
        }}
        camera={{ position: [0, 0, 3.7], fov: 42 }}
      >
        <GlobeScene scrollRef={scrollRef} reducedMotion={reducedMotion} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.6}
        />
      </Canvas>
    </div>
  );
}
