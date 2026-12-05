/**
 * Site header.
 *
 *     WORK  ABOUT              KC              CONTACT  INSTAGRAM
 *
 * Two states, and the whole design is the transition between them.
 *
 * At the top of a page there is no header surface at all: no bar, no rule, no
 * dot, no container. Just the navigation and the centred mark set directly on
 * whatever is behind them — which, on the landing page, is the photograph. The
 * hero is meant to be one uninterrupted image and anything drawn across the
 * top of it is a line through the picture.
 *
 * Once the visitor scrolls, the same three cells gather into a compact
 * floating capsule: translucent, blurred, lifted, with a single bright hairline
 * along its upper edge where a piece of glass would catch the light. The
 * navigation shrinks, the mark shrinks, the mark stays exactly centred, and
 * returning to the top dissolves all of it again.
 *
 * Constraints that shaped it:
 *
 *   - the header is `position: fixed`, so none of this moves the page. Height,
 *     width and radius can all change without a pixel of layout shift.
 *   - `backdrop-filter` is not universal. Without it a translucent panel is
 *     just a see-through panel with type on it, so the `@supports` fallback
 *     drops the translucency and goes opaque rather than going unreadable.
 *   - blur is expensive and, past about 20px, stops looking like glass and
 *     starts looking like frosting. 18px with a little saturation is where it
 *     still reads as a surface with a scene behind it.
 *   - under `prefers-reduced-motion` the two states simply swap.
 *
 * Mobile is the same object at a smaller size: mark dead centre, hamburger to
 * the right, same capsule on scroll.
 */

import { useEffect, useRef, useState } from 'react';
import { Box, IconButton } from '@mui/material';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { KCLogo } from '../../assets/branding/KCLogo';
import { primaryNav, routes, secondaryNav } from '../../constants/navigation';
import { NavLink } from '../navigation/NavLink';
import { MobileMenu } from '../navigation/MobileMenu';
import { site } from '../../config/site';
import { zIndex } from '../../theme/tokens';

export interface HeaderProps {
  /**
   * True on routes that open on a full-screen dark photograph. The navigation
   * then starts as ivory type directly on the image and only takes its glass
   * once the visitor has scrolled past the hero.
   */
  onDarkHero?: boolean;
}

export function Header({ onDarkHero = false }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [condensed, setCondensed] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    // On a dark-hero route the handover happens as the hero leaves, not at
    // the first few pixels of scroll.
    const onScroll = () =>
      setCondensed(window.scrollY > (onDarkHero ? window.innerHeight * 0.72 : 48));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [onDarkHero]);

  const glass = condensed;
  const onDark = onDarkHero && !condensed;
  const ink = onDark ? 'var(--kc-dark-text)' : 'var(--kc-black)';

  // The capsule, in its two tints. Both are the page's own colours at low
  // alpha, so the glass takes the temperature of whatever is behind it rather
  // than introducing a third surface colour.
  const tint = onDarkHero
    ? 'color-mix(in srgb, var(--kc-ivory) 80%, transparent)'
    : 'color-mix(in srgb, var(--kc-ivory) 78%, transparent)';
  const opaque = 'var(--kc-ivory)';

  return (
    <>
      <Box
        component="header"
        sx={{
          position: 'fixed',
          top: 'calc(var(--kc-safe-top) + clamp(0.625rem, 1.3vw, 1.125rem))',
          left: 0,
          right: 0,
          zIndex: zIndex.header,
          display: 'flex',
          justifyContent: 'center',
          px: 'var(--kc-header-inset)',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            pointerEvents: 'auto',
            width: '100%',
            // At the top the navigation lines up with the page's own content
            // column. As the capsule forms it pulls in by the header inset on
            // each side, which is what makes it read as a separate object
            // floating over the page rather than as the page's top edge.
            maxWidth: glass
              ? 'calc(var(--kc-content-max) - 2 * var(--kc-header-inset))'
              : 'var(--kc-content-max)',
            px: glass
              ? 'max(0.875rem, calc(var(--kc-gutter) - var(--kc-header-inset)))'
              : 'var(--kc-gutter)',
            height: {
              xs: glass ? 50 : 58,
              md: glass ? 54 : 64,
              lg: glass ? 58 : 72,
            },
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            gap: { xs: 1.5, lg: 3 },
            color: ink,

            borderRadius: '999px',
            backgroundColor: glass ? tint : 'transparent',
            // A hairline edge, and a brighter one along the top: a pane of
            // glass is visible because of what its edges do to the light, not
            // because of its fill.
            border: glass
              ? '1px solid color-mix(in srgb, var(--kc-white) 55%, transparent)'
              : '1px solid transparent',
            boxShadow: glass
              ? '0 1px 0 0 color-mix(in srgb, var(--kc-white) 70%, transparent) inset, 0 10px 30px rgba(17, 17, 17, 0.09)'
              : 'none',
            backdropFilter: glass ? 'saturate(140%) blur(18px)' : 'none',
            WebkitBackdropFilter: glass ? 'saturate(140%) blur(18px)' : 'none',

            transition:
              'height var(--kc-duration-nav) var(--kc-ease), max-width var(--kc-duration-nav) var(--kc-ease), padding var(--kc-duration-nav) var(--kc-ease), background-color var(--kc-duration-nav) var(--kc-ease), border-color var(--kc-duration-nav) var(--kc-ease), box-shadow var(--kc-duration-nav) var(--kc-ease), color var(--kc-duration-nav) var(--kc-ease)',

            // Without backdrop-filter a translucent capsule is simply a
            // see-through one, and the type goes onto whatever happens to be
            // passing underneath. Go opaque instead.
            '@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))':
              {
                backgroundColor: glass ? opaque : 'transparent',
              },
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          }}
        >
          {/* Left — desktop navigation */}
          <Box
            component="nav"
            aria-label="Main"
            sx={{
              display: { xs: 'none', lg: 'flex' },
              gap: 4,
              justifySelf: 'start',
              alignItems: 'center',
            }}
          >
            {primaryNav.map((item) => (
              <NavLink key={item.label} item={item} onDark={onDark} />
            ))}
          </Box>

          {/* Left — mobile spacer, the exact width of the menu control, so the
              mark is centred on the page and not merely on what is left over
              beside it. */}
          <Box sx={{ display: { xs: 'block', lg: 'none' }, width: 44 }} aria-hidden="true" />

          {/* Centre — the mark */}
          <Box
            component={Link}
            to={routes.home}
            aria-label={`${site.monogram} — ${site.brandNameShort} home`}
            sx={{
              justifySelf: 'center',
              display: 'block',
              lineHeight: 0,
              transformOrigin: 'center',
              transition:
                'transform var(--kc-duration-hover) var(--kc-ease), opacity var(--kc-duration-hover) var(--kc-ease)',
              '&:hover': { opacity: 0.84, transform: 'scale(1.04)' },
              '&:active': { opacity: 1, transform: 'scale(0.95)' },
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'none',
                '&:hover, &:active': { transform: 'none' },
              },
            }}
          >
            <Box
              sx={{
                '& svg': {
                  width: { xs: glass ? 34 : 38, md: glass ? 38 : 44, lg: glass ? 42 : 52 },
                  height: { xs: glass ? 34 : 38, md: glass ? 38 : 44, lg: glass ? 42 : 52 },
                  transition:
                    'width var(--kc-duration-nav) var(--kc-ease), height var(--kc-duration-nav) var(--kc-ease)',
                },
                '@media (prefers-reduced-motion: reduce)': { '& svg': { transition: 'none' } },
              }}
            >
              <KCLogo variant={onDark ? 'dark' : 'light'} />
            </Box>
          </Box>

          {/* Right — desktop navigation */}
          <Box
            component="nav"
            aria-label="Contact and social"
            sx={{
              display: { xs: 'none', lg: 'flex' },
              gap: 4,
              justifySelf: 'end',
              alignItems: 'center',
            }}
          >
            {secondaryNav.map((item) => (
              <NavLink key={item.label} item={item} onDark={onDark} />
            ))}
          </Box>

          {/* Right — mobile menu control */}
          <Box sx={{ display: { xs: 'flex', lg: 'none' }, justifySelf: 'end' }}>
            <IconButton
              ref={toggleRef}
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="kc-mobile-menu"
              sx={{
                color: ink,
                width: 44,
                height: 44,
                borderRadius: '999px',
                transition: 'transform var(--kc-duration-press) var(--kc-ease)',
                '&:active': { transform: 'scale(0.92)' },
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'none',
                  '&:active': { transform: 'none' },
                },
              }}
            >
              <Menu size={20} strokeWidth={1.3} aria-hidden="true" />
            </IconButton>
          </Box>
        </Box>
      </Box>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} returnFocusRef={toggleRef} />
    </>
  );
}

export default Header;
