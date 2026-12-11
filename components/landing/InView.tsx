"use client";

/* Small scroll-in helpers for the landing sections: a staggered rise, and a bar that grows to its value. */
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export function InView({ i = 0, children, className }: { i?: number; children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -12% 0px" }} transition={{ duration: 0.6, delay: i * 0.14, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function GrowBar({ pct, className, delay = 0 }: { pct: number; className?: string; delay?: number }) {
  return (
    <span className="block h-2.5 w-full bg-hairline">
      <motion.span className={cn("block h-full", className)} initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }} />
    </span>
  );
}
