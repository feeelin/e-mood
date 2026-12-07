import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FileUpload } from '@/pages/home/ui/playlists/FileUpload'
import { PlaylistCard } from '@/pages/home/ui/playlists/PlaylistCard'
import { PlaylistCardModal } from '@/pages/home/ui/playlists/PlaylistCardModal'
import { NeuroSelectionModal } from '@/pages/home/ui/modes/NeuroSelectionModal'
import type { IPlaylist } from '@/shared/api'

const selectFile = (file: File) => {
  fireEvent.change(screen.getByLabelText('Загрузите свой трек'), {
    target: { files: [file] },
  })
}

describe('Interaction regressions', () => {
  it('clears a previously selected MP3 when a later selection is invalid', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<FileUpload />)

    selectFile(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' }))
    expect(screen.getByText('song.mp3')).toBeInTheDocument()

    selectFile(new File(['notes'], 'notes.txt', { type: 'text/plain' }))
    expect(screen.queryByText('song.mp3')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Загрузить' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Сначала выберите файл')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('does not show a prompt error before submission or after a valid one', () => {
    const handleClose = vi.fn()
    const onSubmit = vi.fn()
    const { rerender } = render(
      <NeuroSelectionModal
        handleClose={handleClose}
        onSubmit={onSubmit}
        open={true}
      />,
    )
    expect(
      screen.queryByText('Введите запрос для нейросети'),
    ).not.toBeInTheDocument()

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'ambient' },
    })
    fireEvent.submit(document.querySelector('form')!)
    expect(onSubmit).toHaveBeenCalledWith('ambient')

    rerender(
      <NeuroSelectionModal
        handleClose={handleClose}
        onSubmit={onSubmit}
        open={false}
      />,
    )
    rerender(
      <NeuroSelectionModal
        handleClose={handleClose}
        onSubmit={onSubmit}
        open={true}
      />,
    )
    expect(
      screen.queryByText('Введите запрос для нейросети'),
    ).not.toBeInTheDocument()
  })

  it('renders a playlist whose tracks are absent', () => {
    const playlist: IPlaylist = { id: 'playlist-1', name: 'Empty' }
    render(<PlaylistCardModal playlist={playlist} open={true} close={vi.fn()} />)
    expect(screen.getByRole('heading', { level: 3, name: 'Empty' })).toBeInTheDocument()
  })

  it('prevents the default action when opening a card from the keyboard', () => {
    render(
      <PlaylistCard
        card={{ id: 'playlist-1', name: 'Rock', description: 'Classic' }}
        click={vi.fn()}
      />,
    )
    const card = screen.getByRole('button', { name: /Rock/ })
    expect(fireEvent.keyDown(card, { key: 'Enter' })).toBe(false)
    expect(fireEvent.keyDown(card, { key: ' ' })).toBe(false)
  })
})
