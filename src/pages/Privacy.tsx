/**
 * Privacy Policy.
 *
 * Describes what this site actually does — which is very little. It is a
 * static, frontend-only portfolio with no backend, no database, no accounts,
 * no analytics and no third-party tracking, so the policy says exactly that
 * rather than reciting boilerplate about data it never collects.
 */

import { Box } from '@mui/material';
import { SectionLabel } from '../components/common/SectionLabel';
import { PageTransition } from '../components/common/PageTransition';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { mailtoHref, site } from '../config/site';

interface Section {
  heading: string;
  body: readonly (string | { type: 'list'; items: readonly string[] })[];
}

const SECTIONS: readonly Section[] = [
  {
    heading: 'The short version',
    body: [
      `This website is a static photography portfolio. It has no backend, no database and no user accounts. It does not run analytics, advertising or third-party tracking scripts, and it does not set any cookies.`,
    ],
  },
  {
    heading: 'Information collected',
    body: [
      'No personal information is collected, stored or processed by this website. There are no newsletter sign-ups, comment fields or logins.',
      'The enquiry form on the contact page has no backend behind it. What you type stays in your browser: submitting it opens your own mail application with the message ready to send, so the message travels from your mail provider to the photographer and never passes through this website. Nothing is stored, logged or transmitted from the page.',
      'A small amount of technical information — such as your IP address, browser type and the pages you request — is handled by the static hosting provider that serves these files, as it is for any website. That information is used only to deliver the site and to keep it secure, and it is governed by the hosting provider’s own policy.',
    ],
  },
  {
    heading: 'Cookies and local storage',
    body: [
      'This website sets no cookies and writes nothing to your browser’s local storage. Your browser may cache images and fonts so that repeat visits load faster; that cache lives on your device and is cleared with your normal browser controls.',
    ],
  },
  {
    heading: 'External links',
    body: [
      'The site links to an external Instagram profile. Selecting that link takes you to Instagram, which is operated independently and has its own privacy policy and tracking practices. No Instagram feed, widget, pixel or script is embedded here, so Instagram is not aware of your visit unless you choose to follow the link.',
      'Email and telephone links open your own mail or telephone application. Contacting the photographer that way is a direct communication between you and the photographer; it does not pass through this website.',
    ],
  },
  {
    heading: 'Photography and copyright',
    body: [
      `All photographs on this website are the work of ${site.photographer.name} and remain their property. They may not be reproduced, redistributed, modified or used commercially without written permission.`,
      'If you appear in a photograph on this site and would like it removed, please get in touch and it will be taken down.',
    ],
  },
  {
    heading: 'Your rights',
    body: [
      'Because no personal data is collected by this site, there is nothing held about you to access, correct, export or erase. If you have contacted the photographer directly by email or telephone, you may ask at any time for that correspondence to be deleted.',
    ],
  },
  {
    heading: 'Changes to this policy',
    body: [
      'If the site ever changes in a way that affects this policy — for example if analytics were added — this page will be updated before that change goes live.',
    ],
  },
];

export function Privacy() {
  useDocumentMeta({
    title: 'Privacy Policy',
    description:
      'Privacy policy for the Kalyan Chakaravarthi photography portfolio: a static site with no tracking, no cookies and no personal data collection.',
  });

  return (
    <PageTransition>
      <Box
        sx={{
          maxWidth: 'var(--kc-max-width)',
          mx: 'auto',
          px: 'var(--kc-gutter)',
          pt: 'calc(var(--kc-header-clearance) + 1.5rem)',
          pb: 'var(--kc-section)',
        }}
      >
        <Box sx={{ maxWidth: '44rem' }}>
          <SectionLabel>Legal</SectionLabel>

          <Box component="h1" sx={{ typography: 'h1', mt: 2.5 }}>
            Privacy Policy
          </Box>

          <Box sx={{ mt: 2, typography: 'caption', color: 'text.secondary' }}>
            Last updated 4 December 2026
          </Box>

          <Box
            aria-hidden="true"
            sx={{ width: 48, height: '1px', backgroundColor: 'var(--kc-gold)', my: 5 }}
          />

          {SECTIONS.map((section) => (
            <Box key={section.heading} component="section" sx={{ mb: 5 }}>
              <Box component="h2" sx={{ typography: 'h3', mb: 2 }}>
                {section.heading}
              </Box>
              {section.body.map((block) =>
                typeof block === 'string' ? (
                  <Box
                    key={block.slice(0, 32)}
                    component="p"
                    sx={{ typography: 'body1', color: 'text.primary', mb: 2 }}
                  >
                    {block}
                  </Box>
                ) : (
                  <Box
                    key="list"
                    component="ul"
                    sx={{ pl: 2.5, mb: 2, listStyle: 'disc', color: 'text.primary' }}
                  >
                    {block.items.map((item) => (
                      <Box key={item} component="li" sx={{ typography: 'body1', mb: 1 }}>
                        {item}
                      </Box>
                    ))}
                  </Box>
                ),
              )}
            </Box>
          ))}

          <Box component="section">
            <Box component="h2" sx={{ typography: 'h3', mb: 2 }}>
              Contact
            </Box>
            <Box component="p" sx={{ typography: 'body1' }}>
              Questions about this policy can be sent to{' '}
              <Box
                component="a"
                href={mailtoHref}
                sx={{
                  borderBottom: '1px solid var(--kc-gold)',
                  transition: 'color var(--kc-duration-hover) var(--kc-ease)',
                  '&:hover': { color: 'var(--kc-gold)' },
                }}
              >
                {site.contact.email}
              </Box>
              .
            </Box>
          </Box>
        </Box>
      </Box>
    </PageTransition>
  );
}

export default Privacy;
