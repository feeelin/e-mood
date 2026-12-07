import { PLAYLISTS_URL, UPLOAD_TRACK_URL } from '@/shared/config'
import type { IPlaylist } from './api.client'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isOptionalText = (value: unknown) =>
  value === undefined || value === null || typeof value === 'string'

const PLAYLIST_TEXT_FIELDS = [
  'id',
  'name',
  'description',
  'ownerId',
  'coverUrl',
] as const

const TRACK_TEXT_FIELDS = ['id', 'title', 'artist', 'url', 'duration'] as const

const isTrack = (value: unknown) =>
  isRecord(value) &&
  TRACK_TEXT_FIELDS.every((field) => isOptionalText(value[field]))

const isPlaylist = (value: unknown): value is IPlaylist =>
  isRecord(value) &&
  PLAYLIST_TEXT_FIELDS.every((field) => isOptionalText(value[field])) &&
  (value.tracks === undefined ||
    (Array.isArray(value.tracks) && value.tracks.every(isTrack)))

export const fetchPlaylists = async (
  signal?: AbortSignal,
): Promise<IPlaylist[]> => {
  const response = await fetch(PLAYLISTS_URL, { signal })
  if (!response.ok) {
    throw new Error(`Не удалось загрузить плейлисты (${response.status})`)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('Сервер вернул некорректный список плейлистов')
  }

  return data.filter(isPlaylist)
}

export const uploadTrack = async (
  file: File,
  signal?: AbortSignal,
): Promise<unknown> => {
  const body = new FormData()
  body.append('files', file)

  const response = await fetch(UPLOAD_TRACK_URL, {
    method: 'POST',
    body,
    signal,
  })
  if (!response.ok) {
    throw new Error(`Не удалось загрузить трек (${response.status})`)
  }

  const text = await response.text()
  return text ? JSON.parse(text) : undefined
}
