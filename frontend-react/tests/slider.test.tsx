import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TrackSlider } from '@/pages/home/ui/player/TrackSlider'

// Capture the props TrackSlider hands to MUI so the range contract is asserted
// directly instead of being inferred from generated markup.
vi.mock('@mui/material', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mui/material')>()
  return {
    ...actual,
    Slider: (props: {
      max: number
      value: number
      marks: Array<{ value: number; label: string }>
      'aria-label'?: string
      [key: string]: unknown
    }) => {
      const extraProps = ['duration', 'currentDuration', 'fullWidth'].filter(
        (key) => key in props,
      )
      return (
        <div
          data-testid="slider"
          data-max={props.max}
          data-value={props.value}
          data-aria-label={props['aria-label']}
          data-mark-values={props.marks.map((mark) => mark.value).join(',')}
          data-extra-props={extraProps.join(',')}
        >
          {props.marks.map((mark, index) => (
            <span key={`${mark.value}-${index}`} data-mark-label={mark.value}>
              {mark.label}
            </span>
          ))}
        </div>
      )
    },
  }
})

describe('TrackSlider props', () => {
  it('derives max, mark values and correct labels from milliseconds', () => {
    render(<TrackSlider duration={125_000} />)

    const slider = screen.getByTestId('slider')
    expect(slider).toHaveAttribute('data-max', '125')
    expect(slider).toHaveAttribute('data-mark-values', '0,125')
    expect(slider).toHaveAttribute('data-value', '0')
    expect(slider).toHaveAttribute('data-aria-label', 'Позиция трека')
    expect(slider).toHaveAttribute('data-extra-props', '')
    expect(screen.getByText('0:00')).toBeInTheDocument()
    expect(screen.getByText('2:05')).toBeInTheDocument()
  })

  it('falls back to a zero duration with one zero mark', () => {
    render(<TrackSlider duration={null} />)

    const slider = screen.getByTestId('slider')
    expect(slider).toHaveAttribute('data-max', '0')
    expect(slider).toHaveAttribute('data-mark-values', '0')
    expect(screen.getAllByText('0:00')).toHaveLength(1)
  })
})
