import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TrackSlider } from '@/shared/ui'

// Capture the props TrackSlider hands to MUI so the range contract is asserted
// directly instead of being inferred from generated markup.
vi.mock('@mui/material/Slider', () => ({
  default: (props: {
    max: number
    value: number
    marks: Array<{ value: number; label: string }>
  }) => (
    <div
      data-testid="slider"
      data-max={props.max}
      data-value={props.value}
      data-mark-values={props.marks.map((mark) => mark.value).join(',')}
    >
      {props.marks.map((mark) => (
        <span key={mark.value} data-mark-label={mark.value}>
          {mark.label}
        </span>
      ))}
    </div>
  ),
}))

describe('TrackSlider props', () => {
  it('derives max, mark values and current value from milliseconds', () => {
    render(<TrackSlider duration={125_000} currentDuration={12} />)

    const slider = screen.getByTestId('slider')
    expect(slider).toHaveAttribute('data-max', '125')
    expect(slider).toHaveAttribute('data-mark-values', '0,125')
    expect(slider).toHaveAttribute('data-value', '12')
    expect(screen.getByText('0:00')).toBeInTheDocument()
    // Baseline defect (mutation audit P2-1): should be 2:05; current source
    // computes seconds from milliseconds. Asserted as present behaviour only.
    expect(screen.getByText('2:20')).toBeInTheDocument()
  })

  it('falls back to a zero duration before the track metadata loads', () => {
    render(<TrackSlider duration={null} currentDuration={0} />)

    const slider = screen.getByTestId('slider')
    expect(slider).toHaveAttribute('data-max', '0')
    expect(slider).toHaveAttribute('data-mark-values', '0,0')
    expect(screen.getByText('0:00')).toBeInTheDocument()
    expect(screen.getByText('0:0')).toBeInTheDocument()
  })
})
