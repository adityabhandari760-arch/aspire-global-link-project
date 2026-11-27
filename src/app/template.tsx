"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

let hasHydratedOnce = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const [shouldAnimate] = useState(() => hasHydratedOnce);

  useEffect(() => {
    hasHydratedOnce = true;
  }, []);

  return (
    <motion.div
      initial={shouldAnimate ? { y: 20, opacity: 0 } : false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ ease: "easeInOut", duration: 0.5 }}
    >
      {children}
    </motion.div>
  );
}
