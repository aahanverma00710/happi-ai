import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProgressRing } from './ProgressRing'

const SIZE = 48
const STROKE = 5
const CIRCUMFERENCE = 2 * Math.PI * ((SIZE - STROKE) / 2)

function offsetFor(value: number) {
  render(<ProgressRing value={value} color="#4CD137" label="health" />)
  const circle = screen.getByTestId('ring-progress')
  expect(Number(circle.getAttribute('stroke-dasharray'))).toBeCloseTo(CIRCUMFERENCE)
  return Number(circle.getAttribute('stroke-dashoffset'))
}

describe('ProgressRing', () => {
  it('is empty at 0 (offset = full circumference)', () => {
    expect(offsetFor(0)).toBeCloseTo(CIRCUMFERENCE)
    expect(screen.getByRole('img', { name: 'health 0%' })).toBeInTheDocument()
  })

  it('is half full at 0.5', () => {
    expect(offsetFor(0.5)).toBeCloseTo(CIRCUMFERENCE / 2)
    expect(screen.getByRole('img', { name: 'health 50%' })).toHaveTextContent('50%')
  })

  it('is full at 1 (offset 0)', () => {
    expect(offsetFor(1)).toBeCloseTo(0)
    expect(screen.getByRole('img', { name: 'health 100%' })).toBeInTheDocument()
  })

  it('clamps out-of-range values', () => {
    expect(offsetFor(1.7)).toBeCloseTo(0)
  })
})
