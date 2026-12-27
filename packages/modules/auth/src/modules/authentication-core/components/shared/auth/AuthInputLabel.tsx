import React from 'react'
import { Typography } from '@mui/material'

interface AuthInputLabelProps {
  children: React.ReactNode
  required?: boolean
  htmlFor?: string
}

/**
 * Field label per the brand-kit input anatomy (`uikit.html#inputs`): sits above
 * the field, 13px / 600, sentence case, primary text colour. It used to be a
 * tiny uppercase tertiary caption, which read as a section eyebrow rather than
 * the name of the control below it.
 *
 * It is a real `<label>` only when it names a control (`htmlFor`). Without one it is a plain block: a `<label>`
 * that points at nothing is not associated with any input, which is what the one-time-code fields got (the code
 * input is a group of boxes, named by the group's own `aria-label`), and assistive technology reports an orphan
 * label as an unlabelled control next to it.
 */
const AuthInputLabel: React.FC<AuthInputLabelProps> = ({ children, required, htmlFor }) => {
  return (
    <Typography
      component={htmlFor ? 'label' : 'div'}
      htmlFor={htmlFor}
      variant='caption'
      sx={{
        fontWeight: 600,
        fontSize: 'var(--sf-text-sm, 0.8125rem)',
        marginBlockEnd: 'var(--sf-space-2, 8px)',
        display: 'block',
        color: 'text.primary',
        lineHeight: 1.4,
      }}
    >
      {children}
      {required && (
        <Typography
          component='span'
          aria-hidden
          sx={{
            color: (theme) => `var(--sf-error-text, ${theme.palette.error.dark})`,
            marginInlineStart: 0.5,
          }}
        >
          *
        </Typography>
      )}
    </Typography>
  )
}

export default AuthInputLabel
