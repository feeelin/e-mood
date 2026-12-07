import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ModeSelection from '../src/modules/modeSelection/ModeSelection'

// The buttons only expose their props to these children; mock them so the
// mutually-exclusive activation logic can be driven without changing production code.
vi.mock(
  '../src/modules/playlistSelectionButton/PlaylistSelectionButton.tsx',
  () => ({
    default: (props: {
      playlistTitle: string
      playlistDescription: string
      playlistActive: boolean
      setActive: (active: boolean) => void
    }) => (
      <div>
        <span>{`playlist:${props.playlistTitle}:${props.playlistDescription}:${String(props.playlistActive)}`}</span>
        <button onClick={() => props.setActive(true)}>activate playlist</button>
      </div>
    ),
  }),
)

vi.mock(
  '../src/modules/neuroSelectionButton/NeuroSelectionButton.tsx',
  () => ({
    default: (props: {
      neuroSubtitle: string
      active: boolean
      setActive: (active: boolean) => void
    }) => (
      <div>
        <span>{`neuro:${props.neuroSubtitle}:${String(props.active)}`}</span>
        <button onClick={() => props.setActive(true)}>activate neuro</button>
        <button onClick={() => props.setActive(false)}>deactivate neuro</button>
      </div>
    ),
  }),
)

describe('ModeSelection', () => {
  it('keeps playlist and neuro modes mutually exclusive', async () => {
    render(<ModeSelection playlistTitle="Rock" />)

    expect(
      screen.getByText('playlist:Rock:Выключено:false'),
    ).toBeInTheDocument()
    expect(screen.getByText('neuro:Скоро появится!:false')).toBeInTheDocument()

    fireEvent.click(screen.getByText('activate playlist'))

    await waitFor(() =>
      expect(
        screen.getByText('playlist:Rock:Сейчас играет:true'),
      ).toBeInTheDocument(),
    )
    expect(screen.getByText('neuro:Скоро появится!:false')).toBeInTheDocument()

    fireEvent.click(screen.getByText('activate neuro'))

    await waitFor(() =>
      expect(screen.getByText('neuro:Сейчас играет:true')).toBeInTheDocument(),
    )
    expect(screen.getByText('playlist:Rock:Выключено:false')).toBeInTheDocument()

    fireEvent.click(screen.getByText('deactivate neuro'))

    await waitFor(() =>
      expect(screen.getByText('neuro:Скоро появится!:false')).toBeInTheDocument(),
    )
  })
})
