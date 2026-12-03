"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";

/** Gentle one-time entrance. Content is visible immediately when motion is reduced. */
export function Reveal({ delay = 0, y = 14, children, ...props }: HTMLMotionProps<"div"> & { delay?: number; y?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <motion.div {...props}>{children}</motion.div>;
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
