"use client";

import { motion, HTMLMotionProps, AnimatePresence } from "framer-motion";
import { ReactNode } from "react";

export const springTransition = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 0.8,
};

export const smoothTransition = {
  duration: 0.3,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: smoothTransition,
};

export const modalTransition = {
  initial: { opacity: 0, scale: 0.92, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.92, y: 20 },
  transition: springTransition,
};

export const slideInTransition = {
  initial: { opacity: 0, x: -30 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 30 },
  transition: smoothTransition,
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: springTransition,
};

export function MotionModal({ isOpen, onClose, children, className = "", ...props }: {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "initial" | "animate" | "exit">) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial="initial"
          animate="animate"
          exit="exit"
          variants={modalTransition}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${className}`}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          {...props}
        >
          <motion.div
            className="absolute inset-0 bg-[var(--color-pond-deep)]/80 backdrop-blur-[4px]"
            aria-hidden="true"
          />
          <motion.div
            variants={modalTransition}
            className={`relative w-full max-w-md water-glass ${className}`}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MotionCard({ children, className = "", delay = 0, ...props }: {
  children: ReactNode;
  className?: string;
  delay?: number;
} & Omit<HTMLMotionProps<"div">, "initial" | "animate" | "variants">) {
  return (
    <motion.div
      variants={staggerItem}
      initial="initial"
      animate="animate"
      transition={{ ...springTransition, delay }}
      className={`water-glass ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function MotionTabs({ children, className = "", ...props }: {
  children: ReactNode;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "variants">) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function MotionTabPanel({ children, className = "", ...props }: {
  children: ReactNode;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "variants">) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={className}
        variants={slideInTransition}
        initial="initial"
        animate="animate"
        exit="exit"
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function MotionList({ children, className = "", ...props }: {
  children: ReactNode;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "variants">) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function MotionItem({ children, className = "", ...props }: {
  children: ReactNode;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "variants">) {
  return (
    <motion.div
      variants={staggerItem}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function AnimatePresenceWrapper({ children }: { children: ReactNode }) {
  return <AnimatePresence mode="wait">{children}</AnimatePresence>;
}

export function FadeIn({ children, delay = 0, className = "", ...props }: {
  children: ReactNode;
  delay?: number;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "initial" | "animate">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...smoothTransition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function SlideUp({ children, delay = 0, className = "", ...props }: {
  children: ReactNode;
  delay?: number;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "initial" | "animate">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...springTransition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function ScaleIn({ children, delay = 0, className = "", ...props }: {
  children: ReactNode;
  delay?: number;
  className?: string;
} & Omit<HTMLMotionProps<"div">, "initial" | "animate">) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ ...springTransition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
  transition: smoothTransition,
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.92 },
  transition: springTransition,
};