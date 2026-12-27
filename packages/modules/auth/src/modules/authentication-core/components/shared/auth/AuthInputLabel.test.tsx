// @vitest-environment jsdom
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import AuthInputLabel from './AuthInputLabel'

describe('AuthInputLabel', () => {
  afterEach(() => cleanup())

  it('is a real label, associated with its control, when it names one', () => {
    render(
      <>
        <AuthInputLabel htmlFor='email'>Email</AuthInputLabel>
        <input id='email' />
      </>,
    )
    expect(screen.getByLabelText('Email')).toBeTruthy()
    expect(screen.getByText('Email').tagName).toBe('LABEL')
  })

  // The one-time-code field is a group of boxes named by the group's own aria-label; a <label> that points at
  // nothing is reported as an unlinked label beside it.
  it('is not a <label> when there is no control to point at', () => {
    render(<AuthInputLabel>6-Digit Verification Code</AuthInputLabel>)
    expect(screen.getByText('6-Digit Verification Code').tagName).not.toBe('LABEL')
  })
})
