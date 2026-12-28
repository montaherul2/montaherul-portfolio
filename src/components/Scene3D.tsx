import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Edges, Line, Sparkles } from "@react-three/drei";
import * as THREE from "three";

const CYAN = "#00e5ff";
const VIOLET = "#7c3aed";

/* deterministic pseudo-random so the node field is stable between renders */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeLabelTexture(text: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;
  const r = 56;
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, r);
  ctx.fillStyle = "rgba(5,8,14,0.82)";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 62px 'Space Grotesk', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2 + 4);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

const LABELS: { text: string; color: string; radius: number; speed: number; phase: number; tilt: number }[] = [
  { text: "C#", color: CYAN, radius: 2.55, speed: 0.35, phase: 0, tilt: 0.5 },
  { text: ".NET 8", color: VIOLET, radius: 2.85, speed: -0.28, phase: 1.4, tilt: -0.35 },
  { text: "SQL", color: CYAN, radius: 2.6, speed: 0.3, phase: 2.7, tilt: 0.9 },
  { text: "React", color: "#38bdf8", radius: 2.9, speed: -0.32, phase: 4.1, tilt: -0.7 },
  { text: "AI", color: VIOLET, radius: 2.5, speed: 0.4, phase: 5.3, tilt: 0.25 },
];

function OrbitLabel({ label }: { label: (typeof LABELS)[number] }) {
  const ref = useRef<THREE.Sprite>(null!);
  const texture = useMemo(() => makeLabelTexture(label.text, label.color), [label]);
  useFrame((state) => {
    const t = state.clock.elapsedTime * label.speed + label.phase;
    const x = Math.cos(t) * label.radius;
    const z = Math.sin(t) * label.radius;
    const y = Math.sin(t + label.phase) *Math.sin(label.tilt) * 0.9;
    ref.current.position.set(x, y, z);
    const s = 1.15;
    ref.current.scale.set(s, s * 0.32, 1);
  });
  return (
    <sprite ref={ref}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

function ServerCore({ intensity }: { intensity: "High" | "Balanced" | "Low" }) {
  const group = useRef<THREE.Group>(null!);
  const ringA = useRef<THREE.Group>(null!);
  const ringB = useRef<THREE.Group>(null!);
  const core = useRef<THREE.Mesh>(null!);
  const viewport = useThree((s) => s.viewport);
  const size = useThree((s) => s.size);

  const { nodes, links } = useMemo(() => {
    const rand = seeded(42);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 26; i++) {
      pts.push(
        new THREE.Vector3(
          (rand() - 0.5) * 1.7,
          (rand() - 0.5) * 1.7,
          (rand() - 0.5) * 1.7,
        ),
      );
    }
    const linksArr: [THREE.Vector3, THREE.Vector3][] = [];
    for (let i = 0; i < pts.length; i++) {
      let best = -1;
      let bestD = Infinity;
      for (let j = 0; j < pts.length; j++) {
        if (i === j) continue;
        const d = pts[i].distanceTo(pts[j]);
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      }
      if (best >= 0 && bestD < 1.25) linksArr.push([pts[i], pts[best]]);
    }
    return { nodes: pts, links: linksArr };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const g = group.current;
    // mouse parallax — damped toward pointer
    const targetX = state.pointer.y * 0.35;
    const targetY = state.pointer.x * 0.5;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX + Math.sin(t * 0.4) * 0.06, 2.5, delta);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY + t * 0.12, 2.5, delta);
    g.position.y = Math.sin(t * 0.8) * 0.12;

    ringA.current.rotation.z = t * 0.25;
    ringB.current.rotation.z = -t * 0.18;
    core.current.rotation.y = t * 0.6;
    core.current.rotation.x = t * 0.25;

    // scale down on small viewports
    const s = size.width < 640 ? 0.66 : size.width < 1024 ? 0.85 : 1;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x || 1, s, 4, delta));
    void viewport;
  });

  return (
    <group ref={group}>
      {/* frosted glass cube */}
      <mesh>
        <boxGeometry args={[2.15, 2.15, 2.15]} />
        <meshPhysicalMaterial
          color="#8fd8ff"
          transparent
          opacity={0.13}
          roughness={0.12}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.2}
          depthWrite={false}
        />
        <Edges scale={1.02} color={CYAN} threshold={15} />
      </mesh>

      {/* inner glowing core */}
      <mesh ref={core}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.6} roughness={0.3} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color={VIOLET} emissive={VIOLET} emissiveIntensity={2} />
      </mesh>

      {/* circuit nodes + links */}
      {links.map(([a, b], i) => (
        <Line
          key={`l-${i}`}
          points={[a, b]}
          color={i % 3 === 0 ? VIOLET : CYAN}
          transparent
          opacity={0.35}
          lineWidth={1}
        />
      ))}
      {nodes.map((p, i) => (
        <mesh key={`n-${i}`} position={p}>
          <sphereGeometry args={[i % 5 === 0 ? 0.055 : 0.035, 12, 12]} />
          <meshStandardMaterial
            color={i % 3 === 0 ? VIOLET : CYAN}
            emissive={i % 3 === 0 ? VIOLET : CYAN}
            emissiveIntensity={2.2}
          />
        </mesh>
      ))}

      {/* orbit rings */}
      <group ref={ringA} rotation={[Math.PI / 2.6, 0, 0]}>
        <mesh>
          <torusGeometry args={[2.05, 0.012, 10, 140]} />
          <meshBasicMaterial color={CYAN} transparent opacity={0.55} />
        </mesh>
      </group>
      <group ref={ringB} rotation={[Math.PI / 1.8, 0.4, 0]}>
        <mesh>
          <torusGeometry args={[2.4, 0.01, 10, 140]} />
          <meshBasicMaterial color={VIOLET} transparent opacity={0.5} />
        </mesh>
      </group>

      {/* orbiting badge labels (hidden on Low) */}
      {intensity !== "Low" &&
        LABELS.map((l) => <OrbitLabel key={l.text} label={l} />)}

      {intensity === "High" && (
        <>
          <Sparkles count={90} scale={[7, 5, 4]} size={2.4} speed={0.35} color={CYAN} opacity={0.5} />
          <Sparkles count={55} scale={[7, 5, 4]} size={3} speed={0.25} color={VIOLET} opacity={0.45} />
        </>
      )}
      {intensity === "Balanced" && (
        <>
          <Sparkles count={40} scale={[7, 5, 4]} size={2.4} speed={0.3} color={CYAN} opacity={0.45} />
          <Sparkles count={22} scale={[7, 5, 4]} size={3} speed={0.22} color={VIOLET} opacity={0.4} />
        </>
      )}
    </group>
  );
}

export default function Scene3D({ intensity = "Balanced" }: { intensity?: "High" | "Balanced" | "Low" }) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[4, 4, 4]} intensity={26} color={CYAN} />
      <pointLight position={[-4, -2, 2]} intensity={18} color={VIOLET} />
      <ServerCore intensity={intensity} />
    </>
  );
}
