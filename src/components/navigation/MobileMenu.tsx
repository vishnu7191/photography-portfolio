/**
 * Full-screen editorial navigation.
 *
 * A deep-black overlay with the destinations set large in Cormorant Garamond,
 * numbered in gold and separated by hairlines — the index page of a magazine
 * rather than a drawer sliding out of the side.
 *
 * Not an MUI Drawer. A Drawer brings its own paper, elevation, radius and
 * motion, all of which would have to be overridden back out again; this is a
 * plain element carrying the design system's own tokens.
 *
 * Behaviour: focus is trapped while open, Escape closes it, body scroll is
 * locked, navigating closes it, and focus returns to the toggle. Under reduced
 * motion the panel and its items simply appear.
 */

import { useCallback, useEffect, useRef } from 'react';
import { Box, IconButton } from '@mui/material';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Mail, Phone, X } from 'lucide-react';
import { KCLogo } from '../../assets/branding/KCLogo';
import { InstagramIcon } from '../../assets/icons/InstagramIcon';
import { mobileNav, routes } from '../../constants/navigation';
import { instagramHref, mailtoHref, site, telHref } from '../../config/site';
import { setScrollLocked } from '../../hooks/useSmoothScroll';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  /** Focus returns here when the menu closes. */
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const panelVariants = {
  closed: { opacity: 0, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] as const } },
  open: { opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const } },
};

const listVariants = {
  closed: {},
  open: { transition: { staggerChildren: 0.055, delayChildren: 0.1 } },
};

const itemVariants = {
  closed: { opacity: 0, y: 20 },
  open: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

export function MobileMenu({ open, onClose, returnFocusRef }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!open) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const element = panelRef.current;
      if (!element) return;

      const items = Array.from(element.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => node.offsetParent !== null,
      );
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [open, onClose],
  );

  useEffect(() => {
    if (!open) return;

    const returnFocusEl = returnFocusRef.current;
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setScrollLocked(true);

    const timer = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    }, 70);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      setScrollLocked(false);
      window.clearTimeout(timer);
      returnFocusEl?.focus({ preventScroll: true });
    };
  }, [open, handleKeyDown, returnFocusRef]);

  return (
    <AnimatePresence>
      {open ? (
        <Box
          component={motion.div}
          ref={panelRef}
          id="kc-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="kc-on-dark"
          variants={reduced ? undefined : panelVariants}
          initial={reduced ? false : 'closed'}
          animate="open"
          exit={reduced ? undefined : 'closed'}
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            backgroundColor: 'var(--kc-deep-black)',
            color: 'var(--kc-dark-text)',
            display: 'flex',
            flexDirection: 'column',
            paddingTop: 'calc(var(--kc-safe-top) + 1rem)',
            paddingBottom: 'calc(var(--kc-safe-bottom) + 1.75rem)',
            paddingInline: 'var(--kc-gutter)',
            overflowY: 'auto',
            overscrollBehavior: 'contain',
          }}
        >
          {/* Mark and close — the same masthead the page carries, so opening
              the menu does not move the brand. */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <Box sx={{ width: 44 }} aria-hidden="true" />

            <Box
              component={Link}
              to={routes.home}
              onClick={onClose}
              aria-label={`${site.monogram} — ${site.brandNameShort} home`}
              sx={{
                justifySelf: 'center',
                display: 'block',
                lineHeight: 0,
                transition: 'transform var(--kc-duration-press) var(--kc-ease)',
                '&:active': { transform: 'scale(0.95)' },
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'none',
                  '&:active': { transform: 'none' },
                },
              }}
            >
              <KCLogo variant="dark" size={38} />
            </Box>

            <IconButton
              onClick={onClose}
              aria-label="Close navigation menu"
              sx={{
                justifySelf: 'end',
                color: 'var(--kc-dark-text)',
                borderRadius: '999px',
                width: 44,
                height: 44,
                transition: 'transform var(--kc-duration-press) var(--kc-ease)',
                '&:active': { transform: 'scale(0.92)' },
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'none',
                  '&:active': { transform: 'none' },
                },
              }}
            >
              <X size={22} strokeWidth={1.25} aria-hidden="true" />
            </IconButton>
          </Box>

          {/* The index */}
          <Box
            component={motion.nav}
            variants={reduced ? undefined : listVariants}
            initial={reduced ? false : 'closed'}
            animate="open"
            exit={reduced ? undefined : 'closed'}
            aria-label="Main"
            sx={{ mt: { xs: 3.5, sm: 6 }, flex: 1 }}
          >
            {mobileNav.map((entry, index) => {
              const number = String(index + 1).padStart(2, '0');

              const inner = (
                <>
                  <Box
                    aria-hidden="true"
                    sx={{
                      typography: 'caption',
                      color: 'var(--kc-gold)',
                      letterSpacing: '0.2em',
                      pt: { xs: 1.25, sm: 1.75 },
                      minWidth: '2.5rem',
                    }}
                  >
                    {number}
                  </Box>
                  <Box
                    sx={{
                      fontFamily: 'var(--kc-font-heading)',
                      fontWeight: 300,
                      fontSize: 'clamp(1.9rem, 1.1rem + 4vw, 3rem)',
                      lineHeight: 1.25,
                      letterSpacing: '0.01em',
                    }}
                  >
                    {entry.label}
                  </Box>
                </>
              );

              return (
                <Box
                  component={motion.div}
                  key={entry.label}
                  variants={reduced ? undefined : itemVariants}
                >
                  {entry.external ? (
                    <Box
                      component="a"
                      href={entry.to}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      sx={rowSx}
                    >
                      {inner}
                      <Box component="span" className="kc-visually-hidden">
                        (opens in a new tab)
                      </Box>
                    </Box>
                  ) : (
                    <Box component={Link} to={entry.to} onClick={onClose} sx={rowSx}>
                      {inner}
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>

          {/* Contact, quietly, at the foot */}
          <Box
            component={motion.div}
            variants={reduced ? undefined : itemVariants}
            initial={reduced ? false : 'closed'}
            animate="open"
            sx={{ mt: 3.5, display: 'flex', flexDirection: 'column', gap: 1 }}
          >
            <Box component="a" href={mailtoHref} sx={footLinkSx}>
              <Mail size={15} strokeWidth={1.4} aria-hidden="true" />
              {site.contact.email}
            </Box>
            <Box component="a" href={telHref} sx={footLinkSx}>
              <Phone size={15} strokeWidth={1.4} aria-hidden="true" />
              {site.contact.phone}
            </Box>
            <Box
              component="a"
              href={instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              sx={footLinkSx}
            >
              <InstagramIcon size={15} />
              {site.social.instagram.handle}
              <Box component="span" className="kc-visually-hidden">
                (opens in a new tab)
              </Box>
            </Box>
          </Box>
        </Box>
      ) : null}
    </AnimatePresence>
  );
}

const rowSx = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 2,
  width: '100%',
  py: { xs: 1, sm: 1.5 },
  borderBottom: '1px solid var(--kc-dark-border)',
  color: 'var(--kc-dark-text)',
  transition:
    'color var(--kc-duration-hover) var(--kc-ease), padding-inline-start var(--kc-duration-nav) var(--kc-ease)',
  '&:active': { paddingInlineStart: '0.5rem', color: 'var(--kc-gold)' },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '&:active': { paddingInlineStart: 0 },
  },
} as const;

const footLinkSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1.25,
  minHeight: 32,
  typography: 'body2',
  color: 'var(--kc-dark-text-secondary)',
  transition: 'color var(--kc-duration-hover) var(--kc-ease)',
  '&:active': { color: 'var(--kc-gold)' },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
} as const;

export default MobileMenu;
