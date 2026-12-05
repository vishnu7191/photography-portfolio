/**
 * Small editorial label: letter-spaced caps with an optional gold hairline.
 * The only decorative use of the accent colour in page content.
 */

import { Box } from '@mui/material';
import type { ReactNode } from 'react';

export interface SectionLabelProps {
  children: ReactNode;
  rule?: boolean;
  onDark?: boolean;
  component?: React.ElementType;
}

export function SectionLabel({
  children,
  rule = true,
  onDark = false,
  component = 'p',
}: SectionLabelProps) {
  return (
    <Box
      component={component}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.75,
        typography: 'label',
        color: onDark ? 'var(--kc-dark-text-secondary)' : 'text.secondary',
      }}
    >
      {rule ? (
        <Box
          aria-hidden="true"
          sx={{ width: 34, height: '1px', backgroundColor: 'var(--kc-gold)', flexShrink: 0 }}
        />
      ) : null}
      {children}
    </Box>
  );
}

export default SectionLabel;
