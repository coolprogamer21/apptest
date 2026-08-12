import { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

const SPRING = { type: "spring" as const, stiffness: 300, damping: 30 };

export const PageTransition = ({ children, className }: PageTransitionProps) => {
  const reduceMotion = useReducedMotion();

  const variants = reduceMotion
    ? {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 1 },
      }
    : {
        initial: { opacity: 0, scale: 0.98 },
        animate: {
          opacity: 1,
          scale: 1,
          transition: SPRING,
        },
        exit: {
          opacity: 0,
          scale: 1,
          transition: { duration: 0.12, ease: "easeOut" as const },
        },
      };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={variants}
      className={cn("will-change-[transform,opacity] bg-background", className)}
    >
      {children}
    </motion.div>
  );
};
