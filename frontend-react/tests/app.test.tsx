import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { HomePage } from '@/pages/home'
import { Header } from '@/pages/home/ui/header/Header'
import { Player } from '@/pages/home/ui/player/Player'
import { PlayerControl } from '@/pages/home/ui/player/PlayerControl'
import { PlayerControlButtons } from '@/pages/home/ui/player/PlayerControlButtons'
import { NextButton, PreviousButton } from '@/shared/ui'
import homeClasses from '@/pages/home/ui/HomePage.module.css'

const sound = vi.hoisted(() => {
  const play = vi.fn()
  const pause = vi.fn()
  const useSound = vi.fn(() => [
    play,
    { pause, duration: 215_000, sound: {} },
  ])
  return { play, pause, useSound }
})

vi.mock('use-sound', () => ({
  default: sound.useSound,
}))

vi.mock('@react-keycloak/web', () => ({
  useKeycloak: () => ({
    keycloak: {
      authenticated: false,
      login: vi.fn(),
      userInfo: { preferredUsername: 'listener' },
    },
    initialized: true,
  }),
}))

describe('HomePage', () => {
  it('loads the configured track and toggles playback through the player controls', async () => {
    const { container } = render(<HomePage />)

    expect(sound.useSound).toHaveBeenCalledWith(
      'https://mood.eureka-team.ru/api/Files/Content/Gorky_Park_-_Moscow_Calling.mp3',
    )
    expect(screen.getByText('Какой сегодня муд?')).toBeInTheDocument()
    expect(container.querySelector(`.${homeClasses.app}`)).toBeInTheDocument()
    expect(
      container.querySelector(`.${homeClasses.contentContainer}`),
    ).toBeInTheDocument()
    expect(sound.pause).toHaveBeenCalledTimes(1)
    expect(sound.play).not.toHaveBeenCalled()

    fireEvent.click(screen.getByLabelText('play'))

    await waitFor(() => expect(sound.play).toHaveBeenCalledTimes(1))
    expect(screen.getByText('pause')).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('play'))

    await waitFor(() => expect(sound.pause).toHaveBeenCalledTimes(2))
    expect(screen.getByText('play_arrow')).toBeInTheDocument()
  })
})

describe('Header', () => {
  it('renders the logo, playlist browser and profile menu', () => {
    render(<Header />)

    expect(document.querySelector('svg')).toBeInTheDocument()
    expect(screen.getByText('explore')).toBeInTheDocument()
    expect(screen.getByText('account_circle')).toBeInTheDocument()
  })
})

describe('Player', () => {
  it('renders the current track and a slider for its duration', () => {
    render(<Player duration={65_000} currentDuration={12} />)

    expect(screen.getByText('Something in the way')).toBeInTheDocument()
    expect(screen.getByText('Nirvana')).toBeInTheDocument()
    // Baseline defect (mutation audit P2-1): seconds are computed from
    // milliseconds, so 65_000 ms renders 1:20 instead of the correct 1:05.
    expect(screen.getByText('1:20')).toBeInTheDocument()
  })

  it('supports a track without a known duration', () => {
    render(<Player duration={0} currentDuration={0} />)

    expect(screen.getAllByText('0:0').length).toBeGreaterThan(0)
  })
})

describe('PlayerControl', () => {
  it('shows a play button and starts playback on click', () => {
    const setIsPlaying = vi.fn()
    render(<PlayerControl isPlaying={false} setIsPlaying={setIsPlaying} />)

    expect(
      screen.getByRole('heading', { level: 4, name: 'Какой сегодня муд?' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Rock Classic super beautiful')).toBeInTheDocument()
    expect(screen.getByText('play_arrow').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )
    fireEvent.click(screen.getByLabelText('play'))

    expect(setIsPlaying).toHaveBeenCalledWith(true)
  })

  it('shows a pause button and stops playback on click', () => {
    const setIsPlaying = vi.fn()
    render(<PlayerControl isPlaying={true} setIsPlaying={setIsPlaying} />)

    expect(screen.getByText('pause')).toBeInTheDocument()
    expect(screen.getByText('pause').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )
    fireEvent.click(screen.getByLabelText('play'))

    expect(setIsPlaying).toHaveBeenCalledWith(false)
  })
})

describe('PlayerControlButtons', () => {
  it('switches between play and pause buttons with playback state', () => {
    const setIsPlaying = vi.fn()
    const { rerender } = render(
      <PlayerControlButtons isPlaying={false} setIsPlaying={setIsPlaying} />,
    )

    expect(screen.getByText('skip_previous')).toBeInTheDocument()
    expect(screen.getByText('skip_next')).toBeInTheDocument()
    expect(screen.getByText('play_arrow')).toBeInTheDocument()
    for (const icon of ['skip_previous', 'skip_next', 'play_arrow']) {
      expect(screen.getByText(icon).className.split(' ')).toContain(
        'MuiIcon-fontSizeLarge',
      )
    }

    rerender(<PlayerControlButtons isPlaying={true} setIsPlaying={setIsPlaying} />)

    expect(screen.getByText('pause')).toBeInTheDocument()
  })
})

describe('adjacent track buttons', () => {
  it('renders previous and next controls', () => {
    render(
      <>
        <PreviousButton />
        <NextButton />
      </>,
    )

    expect(screen.getByText('skip_previous')).toBeInTheDocument()
    expect(screen.getByText('skip_next')).toBeInTheDocument()
  })
})
