/**
 * Contact — frontend only.
 *
 * There is no backend, so there is no form. A form that cannot deliver a
 * message is worse than no form: direct mailto, tel and Instagram links are
 * honest and work everywhere. A copy-to-clipboard affordance sits beside the
 * email address for desktop visitors with no mail client configured.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, IconButton, Snackbar } from '@mui/material';
import { motion } from 'motion/react';
import { Check, Copy, Mail, Phone } from 'lucide-react';
import { InstagramIcon } from '../assets/icons/InstagramIcon';
import { SectionLabel } from '../components/common/SectionLabel';
import { EnquiryForm } from '../features/contact/EnquiryForm';
import { PageTransition } from '../components/common/PageTransition';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { instagramHref, mailtoHref, site, telHref } from '../config/site';
import { staggerContainer, staggerItem } from '../components/animations/variants';

export function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useDocumentMeta({
    title: 'Contact',
    description: `Get in touch with ${site.photographer.name} for collaborations, commissions and photography enquiries.`,
  });

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(site.contact.email);
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard access can be denied; the mailto link still works.
      setCopied(false);
    }
  }, []);

  return (
    <PageTransition>
      <Box
        sx={{
          maxWidth: 'var(--kc-max-width)',
          mx: 'auto',
          px: 'var(--kc-gutter)',
          pt: 'calc(var(--kc-header-clearance) + 1.5rem)',
          pb: 'var(--kc-section)',
          minHeight: { md: '58svh' },
        }}
      >
        <Box
          component={motion.div}
          variants={staggerContainer(0.09, 0.05)}
          initial="hidden"
          animate="visible"
          sx={{ maxWidth: '46rem' }}
        >
          <Box component={motion.div} variants={staggerItem}>
            <SectionLabel>Contact</SectionLabel>
          </Box>

          {/* The brand name leads the page, as it does on the hero and in the
              footer, so the three places a visitor can land all agree. */}
          <Box
            component={motion.p}
            variants={staggerItem}
            sx={{
              mt: 3,
              typography: 'label',
              letterSpacing: '0.3em',
              color: 'text.secondary',
            }}
          >
            {site.brandName}
          </Box>

          <Box
            component={motion.h1}
            variants={staggerItem}
            sx={{ typography: 'display', mt: 1.5, mb: 2.5 }}
          >
            Let&rsquo;s create together.
          </Box>

          <Box
            component={motion.p}
            variants={staggerItem}
            sx={{
              typography: 'subtitle1',
              color: 'text.secondary',
              maxWidth: '34rem',
              mb: { xs: 5, md: 6 },
            }}
          >
            For collaborations, commissions and photography enquiries — fashion campaigns,
            editorial, portraiture and lookbooks. Studio or location.
          </Box>

          <Box
            component={motion.ul}
            variants={staggerContainer(0.08)}
            sx={{ borderTop: '1px solid var(--kc-warm-grey)', m: 0, p: 0 }}
          >
            {/* Email */}
            <Box component={motion.li} variants={staggerItem} sx={{ ...rowSx, listStyle: 'none' }}>
              <Box sx={labelSx}>
                <Mail size={15} strokeWidth={1.4} aria-hidden="true" />
                Email
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Box component="a" href={mailtoHref} sx={valueSx}>
                  {site.contact.email}
                </Box>
                <IconButton
                  onClick={copyEmail}
                  aria-label={copied ? 'Email address copied' : 'Copy email address'}
                  size="small"
                  sx={{ flexShrink: 0, minWidth: 36, minHeight: 36 }}
                >
                  {copied ? (
                    <Check size={15} strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <Copy size={15} strokeWidth={1.4} aria-hidden="true" />
                  )}
                </IconButton>
              </Box>
            </Box>

            {/* Phone */}
            <Box component={motion.li} variants={staggerItem} sx={{ ...rowSx, listStyle: 'none' }}>
              <Box sx={labelSx}>
                <Phone size={15} strokeWidth={1.4} aria-hidden="true" />
                Phone
              </Box>
              <Box component="a" href={telHref} sx={valueSx}>
                {site.contact.phone}
              </Box>
            </Box>

            {/* Instagram */}
            <Box component={motion.li} variants={staggerItem} sx={{ ...rowSx, listStyle: 'none' }}>
              <Box sx={labelSx}>
                <InstagramIcon size={15} />
                Instagram
              </Box>
              <Box
                component="a"
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                sx={valueSx}
              >
                {site.social.instagram.handle}
                <Box component="span" className="kc-visually-hidden">
                  {' '}
                  (opens in a new tab)
                </Box>
              </Box>
            </Box>
          </Box>

          {/*
            The direct details above are the primary route. The form is a
            convenience for anyone who would rather type than compose a mail
            themselves — it has no backend behind it and says so.
          */}
          <Box component={motion.div} variants={staggerItem} sx={{ mt: { xs: 7, md: 9 } }}>
            <EnquiryForm />
          </Box>
        </Box>
      </Box>

      <Snackbar
        open={copied}
        autoHideDuration={2600}
        onClose={() => setCopied(false)}
        message="Email address copied"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </PageTransition>
  );
}

const rowSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '10rem 1fr' },
  alignItems: 'center',
  gap: { xs: 0.5, sm: 3 },
  py: { xs: 2.5, md: 3.25 },
  borderBottom: '1px solid var(--kc-warm-grey)',
} as const;

const labelSx = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1.25,
  typography: 'label',
  color: 'text.secondary',
} as const;

const valueSx = {
  typography: 'h4',
  fontFamily: 'var(--kc-font-heading)',
  color: 'var(--kc-black)',
  overflowWrap: 'anywhere',
  transition: 'color var(--kc-duration-hover) var(--kc-ease)',
  '&:hover': { color: 'var(--kc-gold)' },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
} as const;

export default Contact;
