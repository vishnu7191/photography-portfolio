/**
 * Enquiry form — frontend only.
 *
 * There is no backend and no third-party form service, so nothing here can
 * post a message to a server. What it does instead is compose the message and
 * hand it to the visitor's own mail application, pre-addressed, with the
 * subject and body already filled in. One tap in their mail app sends it.
 *
 * That distinction is stated on the button and under the form, because a form
 * that silently did nothing — or that implied a message had been sent when it
 * had not — would be worse than no form at all.
 *
 * If the visitor has no mail client configured, the fallback is the same one
 * the rest of the page offers: the address is on screen, and one tap copies it.
 *
 * Styling follows the editorial system: ruled underlines rather than boxes,
 * no filled inputs, no floating labels.
 */

import { useCallback, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { ArrowUpRight, Check } from 'lucide-react';
import { site } from '../../config/site';

type Field = 'name' | 'email' | 'subject' | 'message';

const FIELDS: Array<{
  id: Field;
  label: string;
  type: string;
  required: boolean;
  multiline?: boolean;
  autoComplete?: string;
  placeholder?: string;
}> = [
  { id: 'name', label: 'Name', type: 'text', required: true, autoComplete: 'name' },
  { id: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
  {
    id: 'subject',
    label: 'Subject',
    type: 'text',
    required: false,
    placeholder: 'Editorial commission, campaign, portrait…',
  },
  { id: 'message', label: 'Message', type: 'text', required: true, multiline: true },
];

const EMPTY: Record<Field, string> = { name: '', email: '', subject: '', message: '' };

export function EnquiryForm() {
  const [values, setValues] = useState<Record<Field, string>>(EMPTY);
  const [handedOver, setHandedOver] = useState(false);

  const set = useCallback(
    (id: Field) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = event.target.value;
      setValues((current) => ({ ...current, [id]: next }));
      setHandedOver(false);
    },
    [],
  );

  const mailto = useMemo(() => {
    const subject = values.subject.trim() || 'Photography enquiry';
    const body = [values.message.trim(), '', '—', values.name.trim(), values.email.trim()]
      .filter((line, index) => line !== '' || index === 1)
      .join('\n');

    return `mailto:${site.contact.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  }, [values]);

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      // Native validation has already passed by the time submit fires.
      event.preventDefault();
      window.location.href = mailto;
      setHandedOver(true);
    },
    [mailto],
  );

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      aria-labelledby="kc-enquiry-heading"
      sx={{ display: 'grid', gap: { xs: 2.5, sm: 3 } }}
    >
      <Box
        component="h2"
        id="kc-enquiry-heading"
        sx={{ typography: 'h3', fontFamily: 'var(--kc-font-heading)', m: 0 }}
      >
        Send an enquiry
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2.5, sm: 3 },
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
        }}
      >
        {FIELDS.map((field) => (
          <Box
            key={field.id}
            sx={{
              display: 'grid',
              gap: 1,
              gridColumn: field.multiline || field.id === 'subject' ? { sm: '1 / -1' } : undefined,
            }}
          >
            <Box
              component="label"
              htmlFor={`kc-${field.id}`}
              sx={{ typography: 'label', color: 'text.secondary' }}
            >
              {field.label}
              {field.required ? (
                <Box component="span" aria-hidden="true" sx={{ color: 'var(--kc-gold)', ml: 0.5 }}>
                  *
                </Box>
              ) : null}
            </Box>

            <Box
              component={field.multiline ? 'textarea' : 'input'}
              id={`kc-${field.id}`}
              name={field.id}
              type={field.multiline ? undefined : field.type}
              rows={field.multiline ? 5 : undefined}
              required={field.required}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              value={values[field.id]}
              onChange={set(field.id)}
              sx={{
                // Ruled, not boxed: the form is set like the rest of the page.
                width: '100%',
                border: 0,
                borderBottom: '1px solid var(--kc-warm-grey)',
                borderRadius: 0,
                background: 'transparent',
                color: 'var(--kc-black)',
                fontFamily: 'var(--kc-font-body)',
                fontSize: 'clamp(0.9375rem, 0.9rem + 0.16vw, 1rem)',
                lineHeight: 1.7,
                py: 1,
                px: 0,
                resize: field.multiline ? 'vertical' : undefined,
                minHeight: field.multiline ? 120 : 44,
                transition: 'border-color var(--kc-duration-hover) var(--kc-ease)',
                '&::placeholder': { color: 'var(--kc-grey)', opacity: 1 },
                '&:hover': { borderBottomColor: 'var(--kc-dark-grey)' },
                '&:focus': { outline: 'none', borderBottomColor: 'var(--kc-gold)' },
                '&:focus-visible': { outline: 'none', borderBottomColor: 'var(--kc-gold)' },
                // Only flag a bad value once there is something to be wrong.
                '&:not(:placeholder-shown):invalid': { borderBottomColor: 'var(--kc-black)' },
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
              }}
            />
          </Box>
        ))}
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 2.5,
          mt: { xs: 0.5, sm: 1 },
        }}
      >
        <Box
          component="button"
          type="submit"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1.25,
            minHeight: 48,
            px: 3,
            border: '1px solid var(--kc-black)',
            borderRadius: 0,
            background: 'var(--kc-black)',
            color: 'var(--kc-ivory)',
            cursor: 'pointer',
            typography: 'nav',
            transition:
              'background-color var(--kc-duration-hover) var(--kc-ease), color var(--kc-duration-hover) var(--kc-ease), transform var(--kc-duration-press) var(--kc-ease)',
            '& svg': { transition: 'transform var(--kc-duration-nav) var(--kc-ease)' },
            '&:hover': { backgroundColor: 'transparent', color: 'var(--kc-black)' },
            '&:hover svg': { transform: 'translate(3px, -3px)' },
            '&:active': { transform: 'scale(0.985)' },
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
              '& svg': { transition: 'none' },
              '&:hover svg': { transform: 'none' },
              '&:active': { transform: 'none' },
            },
          }}
        >
          Open in mail app
          <ArrowUpRight size={15} strokeWidth={1.5} aria-hidden="true" />
        </Box>

        {handedOver ? (
          <Box
            role="status"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              typography: 'label',
              color: 'var(--kc-dark-grey)',
            }}
          >
            <Check size={15} strokeWidth={1.6} aria-hidden="true" />
            Your mail app should now be open — press send there.
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}

export default EnquiryForm;
