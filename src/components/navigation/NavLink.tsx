/**
 * A navigation link with the site's single underline treatment.
 *
 * The rule grows from the left on hover and stays drawn while the route is
 * active. It animates `transform: scaleX` only, so it never causes layout.
 */

import { forwardRef } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';
import { NavLink as RouterNavLink } from 'react-router-dom';
import type { NavItem } from '../../constants/navigation';

export interface NavLinkProps {
  item: NavItem;
  onNavigate?: () => void;
  /** Larger type for the mobile menu. */
  size?: 'nav' | 'display';
  /** Inverts colour for use on cinematic dark sections. */
  onDark?: boolean;
}

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { item, onNavigate, size = 'nav', onDark = false },
  ref,
) {
  const ink = onDark ? 'var(--kc-dark-text)' : 'var(--kc-black)';
  const isDisplay = size === 'display';

  const sx: SxProps<Theme> = {
    position: 'relative',
    display: 'inline-block',
    color: ink,
    typography: isDisplay ? 'h2' : 'nav',
    ...(isDisplay
      ? {
          fontFamily: 'var(--kc-font-heading)',
          textTransform: 'none' as const,
          letterSpacing: '0.01em',
        }
      : {
          // Manrope, medium. The masthead is set beside a serif monogram, and
          // at 12-13px a regular weight goes soft next to it — 500 is the
          // weight that holds the line without reading as bold.
          fontWeight: 500,
          letterSpacing: '0.17em',
        }),
    paddingBlock: isDisplay ? 0.5 : 1,
    transition: 'color var(--kc-duration-hover) var(--kc-ease)',
    '&::after': {
      content: '""',
      position: 'absolute',
      left: 0,
      bottom: isDisplay ? '0.12em' : 2,
      width: '100%',
      height: '1px',
      backgroundColor: 'var(--kc-gold)',
      transformOrigin: 'left center',
      transform: 'scaleX(0)',
      transition: 'transform var(--kc-duration-nav) var(--kc-ease)',
    },
    '&:hover::after, &:focus-visible::after, &.active::after': { transform: 'scaleX(1)' },
    '&.active': { color: ink },
    '@media (prefers-reduced-motion: reduce)': {
      '&::after': { transition: 'none' },
    },
  };

  if (item.external) {
    return (
      <Box
        ref={ref}
        component="a"
        href={item.to}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        sx={sx}
      >
        {item.label}
        <Box component="span" className="kc-visually-hidden">
          {' '}
          (opens in a new tab)
        </Box>
      </Box>
    );
  }

  return (
    <Box
      ref={ref}
      component={RouterNavLink}
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      sx={sx}
    >
      {item.label}
    </Box>
  );
});

export default NavLink;
