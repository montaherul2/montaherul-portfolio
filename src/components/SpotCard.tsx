import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { type ReactNode, type MouseEvent } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
  tiltMax?: number;
}

/** Glass card with cursor-following spotlight border + optional subtle 3D tilt. */
export default function SpotCard({ children, className = "", tilt = true, tiltMax = 6 }: Props) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [tiltMax, -tiltMax]), { stiffness: 180, damping: 22 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-tiltMax, tiltMax]), { stiffness: 180, damping: 22 });

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mx.set(px);
    my.set(py);
    e.currentTarget.style.setProperty("--mx", `${px * 100}%`);
    e.currentTarget.style.setProperty("--my", `${py * 100}%`);
  }

  return (
    <motion.div
      onMouseMove={onMove}
      style={tilt ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      className={`spot-card glass rounded-3xl ${className}`}
    >
      {children}
    </motion.div>
  );
}
