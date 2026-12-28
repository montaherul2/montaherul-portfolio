import { Component, lazy, Suspense, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { usePortfolio } from "../context/PortfolioContext";

const Scene3D = lazy(() => import("./Scene3D"));

class CanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* fallback visual takes over; site keeps working */
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function FallbackVisual() {
  return (
    <div className="floaty relative flex h-full w-full items-center justify-center" aria-hidden="true">
      <div className="absolute h-56 w-56 rounded-[2rem] border border-accent/40 bg-accent/5 backdrop-blur-md" />
      <div className="absolute h-72 w-72 rounded-full border border-violet-accent/30 ring-spin" style={{ borderStyle: "dashed" }} />
      <div className="relative z-10 flex flex-col items-center gap-2">
        <span className="font-display text-2xl font-bold text-accent">&lt;/&gt;</span>
        <span className="font-mono text-xs text-muted">C# · .NET 8 · SQL · React · AI</span>
      </div>
    </div>
  );
}

export default function HeroCanvas() {
  const { data } = usePortfolio();
  const intensity = data.appearance.intensity3d;
  const dpr: [number, number] = intensity === "High" ? [1, 2] : intensity === "Low" ? [1, 1.25] : [1, 1.75];
  return (
    <CanvasBoundary fallback={<FallbackVisual />}>
      <Suspense fallback={<FallbackVisual />}>
        <Canvas
          dpr={dpr}
          camera={{ position: [0, 0.4, 7.2], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          aria-label="Interactive 3D glass server core"
          role="img"
        >
          <Scene3D intensity={intensity} />
        </Canvas>
      </Suspense>
    </CanvasBoundary>
  );
}
