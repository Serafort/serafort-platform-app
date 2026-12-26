import React, { useCallback, useMemo, useRef } from 'react'
import { Box, TextField, Typography, useTheme } from '@mui/material'

export interface AuthCodeInputProps {
  /** Current value, without separators. Shorter than `length` is fine. */
  value: string
  onChange: (value: string) => void
  /** Fired once the value reaches `length` characters. */
  onComplete?: (value: string) => void
  length?: number
  /**
   * Segment sizes, e.g. `[4, 4]` renders `XXXX-XXXX` for an RFC 8628 device
   * code. Must sum to `length`. Defaults to one group of `length`.
   */
  groups?: number[]
  separator?: string
  mode?: 'numeric' | 'alphanumeric'
  disabled?: boolean
  error?: boolean
  autoFocus?: boolean
  /** Accessible name for the group, e.g. "Device activation code". */
  label: string
  /** Accessible per-box label builder; receives the 1-based position. */
  boxLabel?: (position: number, total: number) => string
  id?: string
}

const sanitize = (raw: string, mode: 'numeric' | 'alphanumeric') =>
  mode === 'numeric' ? raw.replace(/\D/g, '') : raw.replace(/[^a-z0-9]/gi, '').toUpperCase()

/**
 * Chunked single-character code entry.
 *
 * Replaces the free-text fields the device and MFA screens used, where the
 * user had to type a run of characters into one box with no chunking. Miller's
 * Law: the code is grouped so it can be held in working memory while it is
 * copied off another device.
 *
 * The boxes are pinned to `direction: ltr` on purpose. Verification codes are
 * transcribed left-to-right from another screen in every locale, so mirroring
 * them under RTL would show the code reversed relative to its source.
 */
const AuthCodeInput: React.FC<AuthCodeInputProps> = ({
  value,
  onChange,
  onComplete,
  length = 6,
  groups,
  separator = '-',
  mode = 'numeric',
  disabled = false,
  error = false,
  autoFocus = false,
  label,
  boxLabel,
  id,
}) => {
  const theme = useTheme()
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])

  const resolvedGroups = useMemo(() => {
    if (!groups?.length) return [length]
    const total = groups.reduce((sum, size) => sum + size, 0)
    return total === length ? groups : [length]
  }, [groups, length])

  const chars = useMemo(
    () => Array.from({ length }, (_, index) => value[index] ?? ''),
    [value, length],
  )

  const focusBox = useCallback((index: number) => {
    const target = inputsRef.current[index]
    if (target) {
      target.focus()
      target.select()
    }
  }, [])

  const commit = useCallback(
    (nextChars: string[]) => {
      // Trailing blanks are dropped so `value.length` stays a truthful measure
      // of how much of the code has been entered.
      const next = nextChars.join('').replace(/\s+$/, '')
      onChange(next)
      if (next.length === length) onComplete?.(next)
    },
    [length, onChange, onComplete],
  )

  const handleChange = (index: number, raw: string) => {
    let charToAdd = raw
    if (raw.length > 1 && chars[index] && raw.includes(chars[index])) {
      const idx = raw.indexOf(chars[index])
      charToAdd = raw.slice(0, idx) + raw.slice(idx + chars[index].length)
      if (!charToAdd) charToAdd = raw.slice(-1)
    }
    const cleaned = sanitize(charToAdd, mode)
    const nextChars = [...chars]

    if (!cleaned) {
      nextChars[index] = ''
      commit(nextChars)
      return
    }

    // Typing into a box also accepts a run pasted or autofilled at that box.
    for (let offset = 0; offset < cleaned.length && index + offset < length; offset += 1) {
      nextChars[index + offset] = cleaned[offset]
    }
    commit(nextChars)
    focusBox(Math.min(index + cleaned.length, length - 1))
  }

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Backspace' || event.key === 'Delete') {
      if (!chars[index] && index > 0) {
        event.preventDefault()
        const nextChars = [...chars]
        nextChars[index - 1] = ''
        commit(nextChars)
        focusBox(index - 1)
        return
      }
      if (chars[index]) {
        event.preventDefault()
        const nextChars = [...chars]
        nextChars[index] = ''
        commit(nextChars)
        return
      }
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      focusBox(index - 1)
      return
    }
    if (event.key === 'ArrowRight' && index < length - 1) {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const handlePaste = (index: number, event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault()
    const cleaned = sanitize(event.clipboardData.getData('text'), mode)
    if (!cleaned) return
    const nextChars = [...chars]
    // If the pasted string contains the full code or more, populate from box 0
    const startIdx = cleaned.length >= length ? 0 : index
    for (let offset = 0; offset < cleaned.length && startIdx + offset < length; offset += 1) {
      nextChars[startIdx + offset] = cleaned[offset]
    }
    commit(nextChars)
    focusBox(Math.min(startIdx + cleaned.length, length - 1))
  }

  let cursor = 0

  return (
    <Box
      id={id}
      role='group'
      aria-label={label}
      // The `dir` attribute rather than a CSS `direction` declaration:
      // stylis-plugin-rtl rewrites `direction: ltr` to `rtl` along with every
      // other physical property, which reversed the boxes and put the caret in
      // the last one under Arabic.
      dir='ltr'
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: { xs: '6px', sm: '10px' },
        '@keyframes shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-4px)' },
          '40%, 80%': { transform: 'translateX(4px)' },
        },
      }}
    >
      {resolvedGroups.map((size, groupIndex) => {
        const boxes = Array.from({ length: size }, () => cursor++)
        return (
          <React.Fragment key={`code-group-${groupIndex}`}>
            {groupIndex > 0 && (
              <Typography
                aria-hidden
                sx={{
                  color: 'text.disabled',
                  fontWeight: 600,
                  fontSize: { xs: '1.25rem', sm: '1.5rem' },
                  px: { xs: 0.25, sm: 0.75 },
                  userSelect: 'none',
                  lineHeight: 1,
                }}
              >
                {separator === '-' ? '—' : separator}
              </Typography>
            )}
            <Box sx={{ display: 'flex', gap: { xs: '6px', sm: '10px' } }}>
              {boxes.map((boxIndex) => (
                <TextField
                  key={boxIndex}
                  inputRef={(el: HTMLInputElement | null) => {
                    inputsRef.current[boxIndex] = el
                  }}
                  value={chars[boxIndex]}
                  onChange={(event) => handleChange(boxIndex, event.target.value)}
                  onKeyDown={(event) => handleKeyDown(boxIndex, event)}
                  onPaste={(event) => handlePaste(boxIndex, event)}
                  onFocus={(event) => event.target.select()}
                  disabled={disabled}
                  error={error}
                  autoFocus={autoFocus && boxIndex === 0}
                  autoComplete='one-time-code'
                  slotProps={{
                    htmlInput: {
                      type: 'text',
                      inputMode: mode === 'numeric' ? 'numeric' : 'text',
                      pattern: mode === 'numeric' ? '[0-9]*' : '[a-zA-Z0-9]*',
                      maxLength: length,
                      'aria-label': boxLabel
                        ? boxLabel(boxIndex + 1, length)
                        : `${label} ${boxIndex + 1}/${length}`,
                      style: {
                        textAlign: 'center',
                        fontFamily: 'var(--sf-font-mono, "JetBrains Mono", ui-monospace, monospace)',
                        fontSize: 'clamp(1.125rem, 3.5vw, 1.375rem)',
                        fontWeight: 700,
                        padding: 0,
                      },
                    },
                    input: {
                      sx: {
                        // Desktop: 48px x 56px (radius 8px). Mobile: clamp(36px, 12vw, 48px) x 48px (radius 6px).
                        width: { xs: 'clamp(36px, 12vw, 44px)', sm: 48 },
                        height: { xs: 48, sm: 56 },
                        borderRadius: { xs: 'var(--sf-radius-sm, 6px)', sm: 'var(--sf-radius-md, 8px)' },
                        bgcolor: error
                          ? 'var(--sf-mfa-danger-bg, #FEF2F2)'
                          : `var(--sf-field-bg, ${theme.palette.background.paper})`,
                        animation: error ? 'shake 300ms ease' : 'none',
                        '& fieldset': {
                          borderWidth: error ? 2 : 1,
                          borderColor: error
                            ? 'var(--sf-mfa-danger, #DC2626)'
                            : 'var(--sf-mfa-border-default, #CBD5E1)',
                        },
                        '&:hover fieldset': {
                          borderColor: error ? 'var(--sf-mfa-danger, #DC2626)' : 'text.secondary',
                        },
                        '&.Mui-focused': {
                          boxShadow: '0 0 0 3px rgba(2, 132, 199, 0.15)',
                          '& fieldset': {
                            borderWidth: 2,
                            borderColor: error
                              ? 'var(--sf-mfa-danger, #DC2626)'
                              : 'var(--sf-mfa-border-focus, #0284C7)',
                          },
                        },
                        '&.Mui-error fieldset': {
                          borderColor: 'var(--sf-mfa-danger, #DC2626)',
                        },
                      },
                    },
                  }}
                />
              ))}
            </Box>
          </React.Fragment>
        )
      })}
    </Box>
  )
}

export default AuthCodeInput
