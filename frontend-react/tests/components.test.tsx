import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FileUpload from '../src/components/FileUpload/FileUpload'
import Upload from '../src/components/FileUpload/Upload/Upload'
import PlaylistsList from '../src/components/playlistsList/PlaylistsList'
import PlaylistsCards from '../src/modules/playlistsCards/PlaylistsCards'
import PlaylistCardModal from '../src/modules/PlaylistCardModal/PlaylistCardModal'
import PlaylistCard from '../src/ui/playlistCard/PlaylistCard'
import type { IPlaylist } from '../src/api/api.client'
import fileUploadClasses from '../src/components/FileUpload/FileUpload.module.css'

const playlist: IPlaylist = {
  id: 'playlist-1',
  name: 'Rock',
  description: 'Classic rock',
  coverUrl: 'https://example.test/rock.png',
  tracks: [
    { id: 'track-1', title: 'Song', artist: 'Band' },
    { id: 'track-2', title: 'Another', artist: 'Other band' },
  ],
}

describe.each([
  ['FileUpload', FileUpload, false, true],
  ['Upload', Upload, true, false],
] as const)('%s', (_name, Component, hasFileInput, hasFormClass) => {
  it('uploads on submit and logs the response', async () => {
    const fetchMock = vi.fn(async () => ({ json: async () => ({ uploaded: true }) }))
    vi.stubGlobal('fetch', fetchMock)

    const { container } = render(<Component />)
    const form = container.querySelector('form')!
    expect(form).toHaveAttribute('id', 'uploadForm')
    if (hasFormClass) {
      expect(form.className.split(' ')).toContain(fileUploadClasses.form)
    }
    if (hasFileInput) {
      expect(container.querySelector('input[type="file"]')).toHaveAttribute(
        'name',
        'uploadForm',
      )
    }

    fireEvent.submit(form)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(fetchMock).toHaveBeenCalledWith(
      'https://mood.eureka-team.ru/api/Files/UploadFile?trackId=3fa85f64-5717-4562-b3fc-2c963f66afa6',
      { method: 'POST' },
    )
    await waitFor(() => expect(console.log).toHaveBeenCalledWith({ uploaded: true }))
  })

  it('logs upload failures', async () => {
    const error = new Error('network down')
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(error)))

    const { container } = render(<Component />)
    fireEvent.submit(container.querySelector('form')!)

    await waitFor(() => expect(console.log).toHaveBeenCalledWith(error))
  })
})

describe('PlaylistsCards', () => {
  it('fetches playlists and forwards card clicks', async () => {
    const fetchMock = vi.fn(async () => ({ json: async () => [playlist] }))
    vi.stubGlobal('fetch', fetchMock)
    const onCardsClick = vi.fn()

    render(<PlaylistsCards onCardsClick={onCardsClick} />)

    // Nothing is rendered until the fetch resolves.
    expect(screen.queryByText('Rock')).not.toBeInTheDocument()
    expect(screen.queryByText('play_arrow')).not.toBeInTheDocument()

    const title = await screen.findByText('Rock')
    expect(fetchMock).toHaveBeenCalledWith(
      'https://mood.eureka-team.ru/api/Playlist/ListPlaylists',
    )
    fireEvent.click(title)

    expect(onCardsClick).toHaveBeenCalledWith(playlist)
  })

  it('logs a failed playlist fetch', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new Error('offline'))),
    )

    render(<PlaylistsCards onCardsClick={vi.fn()} />)

    await waitFor(() => expect(console.log).toHaveBeenCalled())
  })
})

describe('PlaylistsList', () => {
  it('opens a playlist modal from a card and closes it', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => [playlist] })))

    render(<PlaylistsList />)

    const cardTitle = await screen.findByText('Rock')
    // The modal must start closed; it only appears after a card click.
    expect(screen.queryByText('Добавить')).not.toBeInTheDocument()
    fireEvent.click(cardTitle)

    expect(await screen.findByText('1. Song - Band')).toBeInTheDocument()
    expect(screen.getByText('2. Another - Other band')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Закрыть'))

    await waitFor(() =>
      expect(screen.queryByText('1. Song - Band')).not.toBeInTheDocument(),
    )
  })
})

describe('PlaylistCardModal', () => {
  it('renders playlist details and its tracks', () => {
    const close = vi.fn()
    render(<PlaylistCardModal playlist={playlist} open={true} close={close} />)

    expect(
      screen.getByRole('heading', { level: 3, name: 'Rock' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Classic rock').tagName).toBe('P')
    expect(screen.getByText('1. Song - Band').tagName).toBe('P')
    expect(screen.getByText('2. Another - Other band')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Закрыть'))
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('renders a playlist without tracks', () => {
    render(
      <PlaylistCardModal
        playlist={{ id: 'playlist-2', name: 'Empty', description: 'Nothing yet' }}
        open={true}
        close={vi.fn()}
      />,
    )

    expect(screen.getByText('Empty')).toBeInTheDocument()
    expect(screen.queryByText(/Song/)).not.toBeInTheDocument()
  })

  it('renders without a selected playlist', () => {
    render(<PlaylistCardModal playlist={undefined} open={true} close={vi.fn()} />)

    expect(screen.getByText('Добавить')).toBeInTheDocument()
  })
})

describe('PlaylistCard', () => {
  it('forwards the whole card when clicked', () => {
    const click = vi.fn()
    render(<PlaylistCard card={playlist} click={click} />)

    expect(
      screen.getByRole('heading', { level: 3, name: 'Rock' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Classic rock').tagName).toBe('P')
    const avatar = screen.getByRole('img')
    expect(avatar).toHaveAttribute('alt', 'Rock')
    expect(avatar).toHaveAttribute('src', 'https://example.test/rock.png')
    expect(screen.getByText('play_arrow')).toBeInTheDocument()
    expect(screen.getByText('play_arrow').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )
    fireEvent.click(screen.getByText('Rock'))

    expect(click).toHaveBeenCalledWith(playlist)
  })

  it('fails clearly when a card is missing', () => {
    // The optional cover/name access happens before the required name access.
    expect(() =>
      PlaylistCard({ card: undefined as never, click: vi.fn() }),
    ).toThrow()
  })
})
