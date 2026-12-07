import { describe, expect, it } from 'vitest'
import { Playlist, Track, User } from '@/shared/api'

describe('generated API models', () => {
  describe('Playlist', () => {
    it('hydrates nested subscribers and tracks from JSON', () => {
      const playlist = Playlist.fromJS({
        id: 'playlist-1',
        name: 'Rock',
        description: 'Classic rock',
        ownerId: 'owner-1',
        coverUrl: 'https://example.test/cover.png',
        subscribers: [{ id: 'user-1', name: 'Ann' }],
        tracks: [
          { id: 'track-1', title: 'Song', url: 'https://example.test/song.mp3' },
          { id: 'track-2', title: 'Another', artist: 'Band' },
        ],
      })

      expect(playlist.id).toBe('playlist-1')
      expect(playlist.name).toBe('Rock')
      expect(playlist.description).toBe('Classic rock')
      expect(playlist.ownerId).toBe('owner-1')
      expect(playlist.coverUrl).toBe('https://example.test/cover.png')
      expect(playlist.subscribers).toHaveLength(1)
      expect(playlist.subscribers![0]).toBeInstanceOf(User)
      expect(playlist.subscribers![0].name).toBe('Ann')
      expect(playlist.tracks).toHaveLength(2)
      expect(playlist.tracks![0]).toBeInstanceOf(Track)
      expect(playlist.tracks![1].artist).toBe('Band')
    })

    it('handles missing data, non-array collections, and primitive input', () => {
      const empty = Playlist.fromJS(undefined)
      expect(empty).toEqual(new Playlist())

      const primitive = Playlist.fromJS('not-an-object')
      expect(primitive.id).toBeUndefined()

      const playlist = new Playlist()
      playlist.init({
        id: 'playlist-2',
        subscribers: 'not-an-array',
        tracks: null,
      })
      expect(playlist.id).toBe('playlist-2')
      expect(playlist.subscribers).toBeUndefined()
      expect(playlist.tracks).toBeUndefined()

      const untouched = new Playlist()
      untouched.init()
      expect(untouched.id).toBeUndefined()
    })

    it('copies data passed to the constructor, including own properties only', () => {
      const copied = new Playlist({ id: 'direct', name: 'Direct' })
      expect(copied.id).toBe('direct')
      expect(copied.name).toBe('Direct')

      const prototype = { inherited: 'ignored' }
      const data = Object.create(prototype) as Record<string, unknown>
      data.id = 'own'
      data.name = 'Own name'
      const fromPrototype = new Playlist(data as never)
      expect(fromPrototype.id).toBe('own')
      expect(fromPrototype.name).toBe('Own name')
      expect((fromPrototype as unknown as Record<string, unknown>).inherited).toBeUndefined()

      expect(new Playlist()).toBeInstanceOf(Playlist)
    })

    it('serializes nested values and tolerates absent collections', () => {
      const playlist = Playlist.fromJS({
        id: 'playlist-3',
        subscribers: [{ id: 'user-2', surname: 'Smith' }],
        tracks: [{ id: 'track-3', duration: '3:21' }],
      })

      const json = playlist.toJSON()
      expect(json).toStrictEqual({
        id: 'playlist-3',
        name: undefined,
        description: undefined,
        ownerId: undefined,
        subscribers: [
          {
            id: 'user-2',
            name: undefined,
            surname: 'Smith',
            pictureUrl: undefined,
          },
        ],
        tracks: [
          {
            id: 'track-3',
            title: undefined,
            artist: undefined,
            url: undefined,
            duration: '3:21',
          },
        ],
        coverUrl: undefined,
      })

      const bare = new Playlist()
      expect(bare.toJSON({})).toStrictEqual({
        id: undefined,
        name: undefined,
        description: undefined,
        ownerId: undefined,
        coverUrl: undefined,
      })
    })

    it('writes into and returns a provided serialization target', () => {
      const playlist = Playlist.fromJS({ id: 'playlist-4', name: 'Target' })
      const target: Record<string, unknown> = { existing: true }

      expect(playlist.toJSON(target)).toBe(target)
      expect(target).toMatchObject({
        existing: true,
        id: 'playlist-4',
        name: 'Target',
      })
    })
  })

  describe('Track', () => {
    it('hydrates and serializes fields', () => {
      const track = Track.fromJS({
        id: 'track-4',
        title: 'Title',
        artist: 'Artist',
        url: 'https://example.test/track.mp3',
        duration: '4:01',
      })

      expect(track).toBeInstanceOf(Track)
      expect(track.toJSON()).toStrictEqual({
        id: 'track-4',
        title: 'Title',
        artist: 'Artist',
        url: 'https://example.test/track.mp3',
        duration: '4:01',
      })
    })

    it('handles absent data and inherited properties', () => {
      expect(Track.fromJS(42).id).toBeUndefined()

      const track = new Track()
      track.init()
      expect(track.toJSON({})).toStrictEqual({
        id: undefined,
        title: undefined,
        artist: undefined,
        url: undefined,
        duration: undefined,
      })

      const data = Object.create({ inherited: true }) as Record<string, unknown>
      data.title = 'Own title'
      const copied = new Track(data as never)
      expect(copied.title).toBe('Own title')
      expect((copied as unknown as Record<string, unknown>).inherited).toBeUndefined()
    })

    it('writes into and returns a provided serialization target', () => {
      const track = Track.fromJS({ id: 'track-5', title: 'Target' })
      const target: Record<string, unknown> = { existing: true }

      expect(track.toJSON(target)).toBe(target)
      expect(target).toMatchObject({
        existing: true,
        id: 'track-5',
        title: 'Target',
      })
    })
  })

  describe('User', () => {
    it('hydrates and serializes fields', () => {
      const user = User.fromJS({
        id: 'user-3',
        name: 'Bob',
        surname: 'Jones',
        pictureUrl: 'https://example.test/avatar.png',
      })

      expect(user).toBeInstanceOf(User)
      expect(user.toJSON()).toStrictEqual({
        id: 'user-3',
        name: 'Bob',
        surname: 'Jones',
        pictureUrl: 'https://example.test/avatar.png',
      })
    })

    it('handles absent data and inherited properties', () => {
      expect(User.fromJS(42).id).toBeUndefined()

      const user = new User()
      user.init()
      expect(user.toJSON({})).toStrictEqual({
        id: undefined,
        name: undefined,
        surname: undefined,
        pictureUrl: undefined,
      })

      const data = Object.create({ inherited: true }) as Record<string, unknown>
      data.surname = 'Own surname'
      const copied = new User(data as never)
      expect(copied.surname).toBe('Own surname')
      expect((copied as unknown as Record<string, unknown>).inherited).toBeUndefined()
    })

    it('writes into and returns a provided serialization target', () => {
      const user = User.fromJS({ id: 'user-4', name: 'Target' })
      const target: Record<string, unknown> = { existing: true }

      expect(user.toJSON(target)).toBe(target)
      expect(target).toMatchObject({
        existing: true,
        id: 'user-4',
        name: 'Target',
      })
    })
  })
})
