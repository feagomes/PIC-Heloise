import { useId } from 'react'
import { Accordion as MuiAccordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material'
import { ChevronDown } from 'lucide-react'
import { useInterfaceText } from './language.jsx'
export function Accordion({ title, count, preview, children, defaultOpen = false, sx }) {
  const t = useInterfaceText()
  const id = useId()
  return (
    <MuiAccordion
      variant="outlined"
      defaultExpanded={defaultOpen}
      disableGutters
      sx={[
        {
          my: 1.5,
          overflow: 'clip',
          borderRadius: 1,
          '&::before': {
            display: 'none',
          },
          '&:first-of-type, &:last-of-type': {
            borderRadius: 1,
          },
          '& .MuiAccordionSummary-root.Mui-expanded [data-accordion-preview]': {
            display: 'none',
          },
        },
        sx,
      ]}
    >
      <AccordionSummary
        id={id}
        aria-controls={id + '-body'}
        expandIcon={<ChevronDown size={20} aria-hidden="true" />}
        sx={{
          minHeight: 56,
          px: 2,
          '& .MuiAccordionSummary-content': {
            minWidth: 0,
          },
        }}
      >
        <span>
          <Typography
            component="span"
            sx={{
              fontWeight: 700,
              display: 'block',
            }}
          >
            {t(title)}
          </Typography>
          {count !== undefined && (
            <Typography
              component="span"
              color="text.secondary"
              variant="body2"
              sx={{
                display: 'block',
              }}
            >
              {count} {t(count === 1 ? 'marcado' : 'marcados')}
            </Typography>
          )}
          {preview && <span data-accordion-preview>{preview}</span>}
        </span>
      </AccordionSummary>
      <AccordionDetails
        sx={{
          borderTop: 1,
          borderColor: 'divider',
          px: 2,
          pt: 1.25,
        }}
      >
        {children}
      </AccordionDetails>
    </MuiAccordion>
  )
}
