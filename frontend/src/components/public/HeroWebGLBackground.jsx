import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Vector2 } from "three";

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 p = (uv - 0.5) * aspect;

    // Gentle pointer and scroll drift
    vec2 drift = vec2(uTime * 0.035, -uTime * 0.02 + uScroll * 0.45);
    vec2 pointerOffset = (uPointer - 0.5) * 0.14;

    float n1 = fbm(p * 1.65 + drift + pointerOffset);
    float n2 = fbm(p * 2.4 - drift * 0.7 + vec2(n1 * 0.6));

    // Subtle contour bands
    float contour = smoothstep(0.46, 0.78, n2);
    float rim = smoothstep(0.54, 0.58, n2) - smoothstep(0.58, 0.63, n2);

    vec3 baseColor = vec3(0.055, 0.055, 0.063);      // #0E0E10
    vec3 smokeColor = vec3(0.153, 0.153, 0.165);     // #27272A
    vec3 lavender = vec3(0.812, 0.647, 0.961);       // #CFA5F5

    vec3 col = mix(baseColor, smokeColor, contour * 0.45);
    col += lavender * (contour * 0.08 + rim * 0.11);

    // Soft vignette toward bottom and edges
    float vignette = smoothstep(1.15, 0.25, length(p));
    col = mix(baseColor, col, vignette);

    gl_FragColor = vec4(col, 0.9);
  }
`;

function ShaderPlane({ scrollRef, pointerRef, reducedMotion }) {
  const materialRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new Vector2(0.5, 0.5) },
      uResolution: { value: new Vector2(1280, 720) },
    }),
    []
  );

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;
    if (!reducedMotion) {
      mat.uniforms.uTime.value += Math.min(delta, 0.05);
    }
    const targetScroll = scrollRef?.current?.progress || 0;
    mat.uniforms.uScroll.value += (targetScroll - mat.uniforms.uScroll.value) * 0.08;
    mat.uniforms.uPointer.value.lerp(pointerRef.current, 0.06);
    mat.uniforms.uResolution.value.set(state.size.width, state.size.height);
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
        transparent
      />
    </mesh>
  );
}

const CSSFallback = () => (
  <div
    className="absolute inset-0 pointer-events-none z-0"
    style={{
      background:
        "radial-gradient(65% 55% at 72% 24%, rgba(207, 165, 245, 0.12) 0%, rgba(39, 39, 42, 0.25) 45%, rgba(14, 14, 16, 0) 100%)",
    }}
  />
);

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

export default function HeroWebGLBackground({ scrollRef }) {
  const containerRef = useRef(null);
  const pointerRef = useRef(new Vector2(0.5, 0.5));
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

    const onPointerMove = (e) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      pointerRef.current.set(
        e.clientX / window.innerWidth,
        1 - e.clientY / window.innerHeight
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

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
      window.removeEventListener("pointermove", onPointerMove);
      observer?.disconnect();
    };
  }, []);

  if (!webglSupported || reducedMotion) {
    return <CSSFallback />;
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      <CSSFallback />
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? "always" : "never"}
        gl={{
          powerPreference: "high-performance",
          antialias: false,
          alpha: true,
        }}
        camera={{ position: [0, 0, 1] }}
      >
        <ShaderPlane
          scrollRef={scrollRef}
          pointerRef={pointerRef}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
