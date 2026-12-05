/**
 * Minimal editorial footer on the cinematic deep-black field.
 *
 * Mark, name, the three ways to reach the photographer, the short navigation
 * and a dynamic copyright. Nothing else.
 */

import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { InstagramIcon } from '../../assets/icons/InstagramIcon';
import { KCLogo } from '../../assets/branding/KCLogo';
import { instagramHref, mailtoHref, site, telHref } from '../../config/site';
import { allNav, routes } from '../../constants/navigation';

const linkSx = {
  display: 'inline-flex',
  alignItems: 'center',
  // Vertical padding, not a larger font: it keeps the editorial scale while
  // giving every footer link a comfortable 32px+ touch target on a phone.
  minHeight: 32,
  paddingBlock: 0.5,
  color: 'var(--kc-dark-text-secondary)',
  typography: 'body2',
  transition: 'color var(--kc-duration-hover) var(--kc-ease)',
  '&:hover': { color: 'var(--kc-gold)' },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
} as const;

export function Footer() {
  const startYear = site.legal.inceptionYear;
  const year = new Date().getFullYear();
  const copyrightYears = year > startYear ? `${startYear}–${year}` : `${startYear}`;

  return (
    <Box
      component="footer"
      className="kc-on-dark"
      sx={{
        backgroundColor: 'var(--kc-deep-black)',
        color: 'var(--kc-dark-text)',
        mt: 'auto',
        pt: 'var(--kc-section-tight)',
        pb: 'calc(var(--kc-safe-bottom) + 2.5rem)',
      }}
    >
      <Box sx={{ maxWidth: 'var(--kc-max-width)', mx: 'auto', px: 'var(--kc-gutter)' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'auto 1fr auto' },
            gap: { xs: 5, md: 6 },
            alignItems: 'start',
            pb: 5,
          }}
        >
          {/* Mark and name */}
          <Box>
            <Box
              component={Link}
              to={routes.home}
              aria-label={`${site.monogram} — ${site.brandNameShort} home`}
              sx={{ display: 'inline-block', color: 'var(--kc-dark-text)' }}
            >
              <KCLogo variant="dark" size={46} />
            </Box>
            <Box sx={{ mt: 2, typography: 'label', letterSpacing: '0.3em' }}>{site.brandName}</Box>
            <Box sx={{ mt: 1, typography: 'caption', color: 'var(--kc-dark-text-secondary)' }}>
              {site.photographer.title}
            </Box>
          </Box>

          {/* Contact */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              justifySelf: { md: 'center' },
            }}
          >
            <Box component="a" href={mailtoHref} sx={linkSx}>
              {site.contact.email}
            </Box>
            <Box component="a" href={telHref} sx={linkSx}>
              {site.contact.phone}
            </Box>
            <Box
              component="a"
              href={instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ ...linkSx, display: 'inline-flex', alignItems: 'center', gap: 1 }}
            >
              <InstagramIcon size={15} />
              {site.social.instagram.handle}
              <Box component="span" className="kc-visually-hidden">
                (opens in a new tab)
              </Box>
            </Box>
          </Box>

          {/* Navigation */}
          <Box
            component="nav"
            aria-label="Footer"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              justifySelf: { md: 'end' },
              textAlign: { md: 'right' },
            }}
          >
            {allNav.map((item) =>
              item.external ? (
                <Box
                  key={item.label}
                  component="a"
                  href={item.to}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ ...linkSx, typography: 'nav' }}
                >
                  {item.label}
                </Box>
              ) : (
                <Box
                  key={item.label}
                  component={Link}
                  to={item.to}
                  sx={{ ...linkSx, typography: 'nav' }}
                >
                  {item.label}
                </Box>
              ),
            )}
          </Box>
        </Box>

        <Box
          sx={{
            borderTop: '1px solid var(--kc-dark-border)',
            pt: 3,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            justifyContent: 'space-between',
            alignItems: 'center',
            typography: 'caption',
            color: 'var(--kc-dark-text-secondary)',
          }}
        >
          <Box component="span">
            © {copyrightYears} {site.brandName}. All photographs by {site.photographer.name}.
          </Box>
          <Box component={Link} to={routes.privacy} sx={{ ...linkSx, typography: 'caption' }}>
            Privacy Policy
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default Footer;
