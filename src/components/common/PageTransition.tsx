/**
 * Wraps routed page content in the shared enter transition.
 *
 * Short and transform-only, so a photograph is never delayed behind it.
 */

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { pageTransition } from '../animations/variants';

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div variants={pageTransition} initial="initial" animate="animate">
      {children}
    </motion.div>
  );
}

export default PageTransition;
