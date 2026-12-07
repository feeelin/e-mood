import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FileUpload } from '@/pages/home/ui/playlists/FileUpload'
import { PlaylistCard } from '@/pages/home/ui/playlists/PlaylistCard'
import { PlaylistCardModal } from '@/pages/home/ui/playlists/PlaylistCardModal'
import { PlaylistsCards } from '@/pages/home/ui/playlists/PlaylistsCards'
import { PlaylistsList } from '@/pages/home/ui/playlists/PlaylistsList'
import { UPLOAD_TRACK_URL } from '@/shared/config'
import type { IPlaylist } from '@/shared/api'
import { Track } from '@/shared/api'

const playlist: IPlaylist = {
  id: 'playlist-1',
  name: 'Rock',
  description: 'Classic rock',
  coverUrl: 'https://example.test/rock.png',
  tracks: [
    new Track({ id: 'track-1', title: 'Song', artist: 'Band' }),
    new Track({ id: 'track-2', title: 'Another', artist: 'Other band' }),
  ],
}

const response = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const text =
    body === undefined
      ? ''
      : typeof body === 'string'
        ? body
        : JSON.stringify(body)
  return {
    ok: init.ok ?? true,
    status: init.status ?? 200,
    json: async () => body,
    text: async () => text,
  } as unknown as Response
}

const selectFile = (file: File) => {
  const input = screen.getByLabelText('Загрузите свой трек')
  fireEvent.change(input, { target: { files: [file] } })
  return input
}

const submitUpload = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Загрузить' }))
}

describe('FileUpload', () => {
  it('uploads a selected MP3 file as multipart form data', async () => {
    const fetchMock = vi.fn(async () => response({ uploaded: true }))
    vi.stubGlobal('fetch', fetchMock)
    const file = new File(['audio'], 'song.mp3', { type: 'audio/mpeg' })
    const { container } = render(<FileUpload />)

    expect(container.querySelector('form')).toHaveAttribute('id', 'uploadForm')
    const input = selectFile(file)
    expect(input).toHaveAttribute('accept', '.mp3,audio/mpeg')
    input.focus()
    expect(input).toHaveFocus()
    expect(screen.getByText('song.mp3')).toBeInTheDocument()

    submitUpload()

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ]
    expect(url).toBe(UPLOAD_TRACK_URL)
    expect(init.method).toBe('POST')
    expect(init.signal).toBeInstanceOf(AbortSignal)
    expect((init.body as FormData).get('files')).toBe(file)
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Загрузить' })).toBeEnabled(),
    )
  })

  it('accepts MP3 files regardless of extension case', async () => {
    const fetchMock = vi.fn(async () => response({ uploaded: true }))
    vi.stubGlobal('fetch', fetchMock)
    render(<FileUpload />)

    selectFile(new File(['audio'], 'SONG.MP3', { type: 'audio/mpeg' }))
    submitUpload()

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
  })

  it('rejects a file that is not an MP3 before uploading', () => {
    const fetchMock = vi.fn(async () => response({}))
    vi.stubGlobal('fetch', fetchMock)
    render(<FileUpload />)

    selectFile(new File(['notes'], 'notes.txt', { type: 'text/plain' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Можно загрузить только MP3-файл',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('clears the selection when the file picker is cancelled', () => {
    render(<FileUpload />)
    const input = screen.getByLabelText('Загрузите свой трек') as HTMLInputElement

    fireEvent.change(input, { target: { files: null } })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('asks for a file when upload is submitted without one', () => {
    const fetchMock = vi.fn(async () => response({}))
    vi.stubGlobal('fetch', fetchMock)
    const { container } = render(<FileUpload />)

    expect(fireEvent.submit(container.querySelector('form')!)).toBe(false)

    expect(screen.getByRole('alert')).toHaveTextContent('Сначала выберите файл')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('clears an invalid-file error after a valid selection', () => {
    const fetchMock = vi.fn(async () => response({}))
    vi.stubGlobal('fetch', fetchMock)
    render(<FileUpload />)

    selectFile(new File(['notes'], 'notes.txt', { type: 'text/plain' }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Можно загрузить только MP3-файл',
    )

    selectFile(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('song.mp3')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects a non-success upload response and enables a retry', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response(null, { ok: false, status: 500 })),
    )
    render(<FileUpload />)
    selectFile(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' }))

    submitUpload()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не удалось загрузить трек',
    )
    expect(screen.getByRole('button', { name: 'Загрузить' })).toBeEnabled()
  })

  it('clears the previous error while retrying an upload', async () => {
    let resolveUpload: (value: Response) => void = () => undefined
    const pending = new Promise<Response>((resolve) => {
      resolveUpload = resolve
    })
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response(null, { ok: false, status: 500 }))
      .mockImplementationOnce(() => pending)
    vi.stubGlobal('fetch', fetchMock)
    render(<FileUpload />)
    selectFile(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' }))

    submitUpload()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не удалось загрузить трек',
    )

    submitUpload()

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Загрузка…' })).toBeDisabled()

    await act(async () => {
      resolveUpload(response({ uploaded: true }))
      await pending
    })
  })

  it('treats an empty 2xx response as a successful upload', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response(undefined)))
    render(<FileUpload />)
    selectFile(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' }))

    submitUpload()

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Загрузить' })).toBeEnabled(),
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('disables controls while the upload is pending', async () => {
    let resolveUpload: (value: Response) => void = () => undefined
    const pending = new Promise<Response>((resolve) => {
      resolveUpload = resolve
    })
    const fetchMock = vi.fn(() => pending)
    vi.stubGlobal('fetch', fetchMock)
    render(<FileUpload />)
    selectFile(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' }))
    const submit = screen.getByRole('button', { name: 'Загрузить' })

    fireEvent.click(submit)
    fireEvent.click(submit)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Загрузка…' })).toBeDisabled()
    expect(screen.getByLabelText('Загрузите свой трек')).toBeDisabled()

    await act(async () => {
      resolveUpload(response({ uploaded: true }))
      await pending
    })

    expect(screen.getByRole('button', { name: 'Загрузить' })).toBeEnabled()
  })

  it('ignores a successful upload that resolves after unmount', async () => {
    let resolveUpload: (value: Response) => void = () => undefined
    let signal: AbortSignal | null | undefined
    const pending = new Promise<Response>((resolve) => {
      resolveUpload = resolve
    })
    vi.stubGlobal(
      'fetch',
      vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
        signal = init?.signal
        return pending
      }),
    )
    const { unmount } = render(<FileUpload />)
    selectFile(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' }))
    submitUpload()
    await waitFor(() => expect(signal).toBeDefined())

    unmount()
    expect(signal?.aborted).toBe(true)

    await act(async () => {
      resolveUpload(response({ uploaded: true }))
      await pending
    })
  })

  it('ignores a rejected upload that settles after unmount', async () => {
    let rejectUpload: (reason?: unknown) => void = () => undefined
    let signal: AbortSignal | null | undefined
    const pending = new Promise<Response>((_resolve, reject) => {
      rejectUpload = reject
    })
    vi.stubGlobal(
      'fetch',
      vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
        signal = init?.signal
        return pending
      }),
    )
    const { unmount } = render(<FileUpload />)
    selectFile(new File(['audio'], 'song.mp3', { type: 'audio/mpeg' }))
    submitUpload()
    await waitFor(() => expect(signal).toBeDefined())

    unmount()
    expect(signal?.aborted).toBe(true)

    await act(async () => {
      rejectUpload(new DOMException('Aborted', 'AbortError'))
      await pending.catch(() => undefined)
    })
  })
})

describe('PlaylistsCards', () => {
  it('fetches playlists and forwards card clicks', async () => {
    const fetchMock = vi.fn(async () => response([playlist]))
    vi.stubGlobal('fetch', fetchMock)
    const onCardsClick = vi.fn()

    render(<PlaylistsCards onCardsClick={onCardsClick} />)

    // Nothing is rendered until the fetch resolves.
    expect(screen.queryByText('Rock')).not.toBeInTheDocument()
    expect(screen.queryByText('play_arrow')).not.toBeInTheDocument()

    const title = await screen.findByText('Rock')
    expect(fetchMock).toHaveBeenCalledWith(
      'https://mood.eureka-team.ru/api/Playlist/ListPlaylists',
      { signal: expect.any(AbortSignal) },
    )
    fireEvent.click(title)

    expect(onCardsClick).toHaveBeenCalledWith(playlist)
  })

  it('skips malformed playlist entries instead of crashing the page', async () => {
    const valid = {
      id: 'playlist-2',
      name: 'Valid',
      description: 'Renders safely',
      tracks: [{ title: 'Song', artist: 'Band' }],
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        response([
          null,
          'not a playlist',
          { name: { nested: true } },
          { name: 'Bad tracks', tracks: {} },
          { name: 'Bad track', tracks: [null] },
          { name: 'Bad title', tracks: [{ title: { nested: true } }] },
          {
            name: 'Mixed tracks',
            tracks: [{ title: 'Good' }, { title: { nested: true } }],
          },
          valid,
        ]),
      ),
    )

    render(<PlaylistsCards onCardsClick={vi.fn()} />)

    expect(await screen.findByText('Valid')).toBeInTheDocument()
    expect(screen.queryByText('Bad tracks')).not.toBeInTheDocument()
    expect(screen.queryByText('Bad track')).not.toBeInTheDocument()
    expect(screen.queryByText('Bad title')).not.toBeInTheDocument()
    expect(screen.queryByText('Mixed tracks')).not.toBeInTheDocument()
  })

  it('renders playlists without ids using an index key fallback', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        response([
          { name: 'First' },
          { name: 'Second' },
        ]),
      ),
    )

    render(<PlaylistsCards onCardsClick={vi.fn()} />)

    expect(await screen.findByText('First')).toBeInTheDocument()
    expect(screen.getByText('Second')).toBeInTheDocument()
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('shows an error for a failed playlist response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response(null, { ok: false, status: 500 })),
    )

    render(<PlaylistsCards onCardsClick={vi.fn()} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не удалось загрузить плейлисты',
    )
  })

  it('aborts the request and ignores its completion after unmount', async () => {
    let signal: AbortSignal | null | undefined
    let resolveRequest: (value: Response) => void = () => undefined
    const pending = new Promise<Response>((resolve) => {
      resolveRequest = resolve
    })
    vi.stubGlobal(
      'fetch',
      vi.fn((_input: RequestInfo | URL, init?: RequestInit) => {
        signal = init?.signal
        return pending
      }),
    )
    const { unmount } = render(<PlaylistsCards onCardsClick={vi.fn()} />)

    unmount()
    expect(signal?.aborted).toBe(true)

    await act(async () => {
      resolveRequest(response([playlist]))
      await pending
    })

    expect(screen.queryByText('Rock')).not.toBeInTheDocument()
  })

  it('ignores a rejected request after unmount', async () => {
    let rejectRequest: (reason?: unknown) => void = () => undefined
    const pending = new Promise<Response>((_resolve, reject) => {
      rejectRequest = reject
    })
    vi.stubGlobal(
      'fetch',
      vi.fn(() => pending),
    )
    const { unmount } = render(<PlaylistsCards onCardsClick={vi.fn()} />)

    unmount()

    await act(async () => {
      rejectRequest(new DOMException('Aborted', 'AbortError'))
      await pending.catch(() => undefined)
    })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('PlaylistsList', () => {
  it('opens a playlist modal from a card and closes it with the keyboard', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response([playlist])))

    render(<PlaylistsList />)

    const cardTitle = await screen.findByText('Rock')
    // The modal must start closed; it only appears after a card click.
    expect(screen.queryByText('Добавить')).not.toBeInTheDocument()
    fireEvent.click(cardTitle)

    expect(await screen.findByText('1. Song - Band')).toBeInTheDocument()
    expect(screen.getByText('2. Another - Other band')).toBeInTheDocument()

    fireEvent.keyDown(screen.getByText('1. Song - Band'), {
      key: 'Escape',
      code: 'Escape',
    })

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
    expect(screen.getByText('1. Song - Band').tagName).toBe('LI')
    expect(screen.getByText('2. Another - Other band')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Закрыть'))
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('renders tracks without ids and closes on Escape', () => {
    const close = vi.fn()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <PlaylistCardModal
        playlist={{
          id: 'playlist-3',
          name: 'No ids',
          tracks: [new Track({ title: 'Anonymous', artist: 'Unknown' })],
        }}
        open={true}
        close={close}
      />,
    )

    expect(screen.getByText('1. Anonymous - Unknown')).toBeInTheDocument()
    expect(errorSpy).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByText('1. Anonymous - Unknown'), {
      key: 'Escape',
      code: 'Escape',
    })
    expect(close).toHaveBeenCalled()
  })

  it('renders without a selected playlist', () => {
    render(<PlaylistCardModal playlist={undefined} open={true} close={vi.fn()} />)

    expect(screen.getByText('Добавить')).toBeInTheDocument()
  })
})

describe('PlaylistCard', () => {
  it('renders the card and forwards it when clicked', () => {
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

    fireEvent.click(screen.getByRole('button', { name: /Rock/ }))

    expect(click).toHaveBeenCalledWith(playlist)
  })

  it('opens exactly once from Enter', () => {
    const click = vi.fn()
    render(<PlaylistCard card={playlist} click={click} />)

    fireEvent.keyDown(screen.getByRole('button', { name: /Rock/ }), {
      key: 'Enter',
    })

    expect(click).toHaveBeenCalledTimes(1)
  })

  it('opens exactly once from Space', () => {
    const click = vi.fn()
    render(<PlaylistCard card={playlist} click={click} />)

    fireEvent.keyDown(screen.getByRole('button', { name: /Rock/ }), {
      key: ' ',
    })

    expect(click).toHaveBeenCalledTimes(1)
  })

  it('ignores unrelated keys', () => {
    const click = vi.fn()
    render(<PlaylistCard card={playlist} click={click} />)

    fireEvent.keyDown(screen.getByRole('button', { name: /Rock/ }), {
      key: 'Escape',
    })

    expect(click).not.toHaveBeenCalled()
  })
})
