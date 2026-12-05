/**
 * A back link that always says where it goes.
 *
 * Deliberately not a browser-history "back": a visitor who arrived from a
 * search result, a shared link or a new tab has no history to go back to, and
 * a control that sometimes leaves the site is worse than no control at all.
 * This is a plain link to a known destination, labelled with that destination,
 * so it does the same thing every time.
 */

import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export interface BackLinkProps {
  to: string;
  /** The destination, named. "All work", not "Back". */
  label: string;
  onDark?: boolean;
}

export function BackLink({ to, label, onDark = false }: BackLinkProps) {
  return (
    <Box
      component={Link}
      to={to}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.25,
        minHeight: 40,
        typography: 'nav',
        color: onDark ? 'var(--kc-dark-text-secondary)' : 'text.secondary',
        transition: 'color var(--kc-duration-hover) var(--kc-ease)',
        '& svg': { transition: 'transform var(--kc-duration-nav) var(--kc-ease)' },
        '&:hover': { color: onDark ? 'var(--kc-dark-text)' : 'var(--kc-black)' },
        '@media (hover: hover) and (pointer: fine)': {
          '&:hover svg': { transform: 'translateX(-4px)' },
        },
        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
          '& svg': { transition: 'none' },
          '&:hover svg': { transform: 'none' },
        },
      }}
    >
      <ArrowLeft size={15} strokeWidth={1.4} aria-hidden="true" />
      {label}
    </Box>
  );
}

export default BackLink;
