import { describe, expect, it, vi } from 'vitest'
import { fetchPlaylists, uploadTrack } from '@/shared/api'
import {
  PLAYLISTS_URL,
  TRACK_URL,
  UPLOAD_TRACK_URL,
} from '@/shared/config'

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

describe('playlist requests', () => {
  it('loads playlists with the configured URL and abort signal', async () => {
    const playlists = [{ id: 'playlist-1', name: 'Rock' }]
    const fetchMock = vi.fn(async () => response(playlists))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()

    await expect(fetchPlaylists(controller.signal)).resolves.toStrictEqual(
      playlists,
    )
    expect(fetchMock).toHaveBeenCalledWith(PLAYLISTS_URL, {
      signal: controller.signal,
    })
  })

  it('rejects non-success responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response([{ id: 'playlist-1' }], { ok: false, status: 503 })),
    )

    await expect(fetchPlaylists()).rejects.toThrow(
      'Не удалось загрузить плейлисты (503)',
    )
  })

  it('rejects a response that is not a playlist array', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response({ playlists: [] })))

    await expect(fetchPlaylists()).rejects.toThrow(
      'Сервер вернул некорректный список плейлистов',
    )
  })

  it('keeps only entries that can be rendered safely', async () => {
    const renderable = {
      id: 'playlist-1',
      name: 'Rock',
      description: null,
      ownerId: undefined,
      coverUrl: 'https://example.test/rock.png',
      tracks: [{ id: 'track-1', title: 'Song', artist: 'Band' }],
    }
    const withoutTracks = { id: 'playlist-2', name: 'Empty' }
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
          renderable,
          withoutTracks,
        ]),
      ),
    )

    await expect(fetchPlaylists()).resolves.toStrictEqual([
      renderable,
      withoutTracks,
    ])
  })
})

describe('track upload request', () => {
  it('posts the selected file in the files field', async () => {
    const result = { uploaded: true }
    const fetchMock = vi.fn(async () => response(result))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()
    const file = new File(['audio'], 'song.mp3', { type: 'audio/mpeg' })

    await expect(uploadTrack(file, controller.signal)).resolves.toStrictEqual(
      result,
    )

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ]
    expect(url).toBe(UPLOAD_TRACK_URL)
    expect(init.method).toBe('POST')
    expect(init.signal).toBe(controller.signal)
    expect(init.body).toBeInstanceOf(FormData)
    expect((init.body as FormData).get('files')).toBe(file)
  })

  it('rejects non-success responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response(null, { ok: false, status: 403 })),
    )
    const file = new File(['audio'], 'song.mp3', { type: 'audio/mpeg' })

    await expect(uploadTrack(file)).rejects.toThrow(
      'Не удалось загрузить трек (403)',
    )
  })

  it('treats an empty 2xx body as a successful upload', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response(undefined)))
    const file = new File(['audio'], 'song.mp3', { type: 'audio/mpeg' })

    await expect(uploadTrack(file)).resolves.toBeUndefined()
  })
})

describe('API URL defaults', () => {
  it('keeps the production URLs used by the frontend contract', () => {
    expect(PLAYLISTS_URL).toBe(
      'https://mood.eureka-team.ru/api/Playlist/ListPlaylists',
    )
    expect(TRACK_URL).toBe(
      'https://mood.eureka-team.ru/api/Files/Content/Gorky_Park_-_Moscow_Calling.mp3',
    )
    expect(UPLOAD_TRACK_URL).toBe(
      'https://mood.eureka-team.ru/api/Files/UploadFile?trackId=3fa85f64-5717-4562-b3fc-2c963f66afa6',
    )
  })
})
