import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const STUDIO_EASE = [0.22, 1, 0.36, 1];

export function SectionReveal({
  children,
  className = "",
  delay = 0,
  y = 28,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: STUDIO_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className = "",
  stagger = 0.08,
  delayChildren = 0,
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "", y = 20, x = 0 }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y, x },
        visible: {
          opacity: 1,
          y: 0,
          x: 0,
          transition: { duration: 0.5, ease: STUDIO_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxMockup({ children, className = "" }) {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 0.5, 1], [18, 0, -24]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.985, 1, 1.01]);
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [5, 2, 0]);

  return (
    <div ref={targetRef} className={className} style={{ perspective: 1400 }}>
      <motion.div style={{ y, scale, rotateX }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
