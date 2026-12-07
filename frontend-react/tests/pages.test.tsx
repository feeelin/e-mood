import { describe, expect, it } from 'vitest'
import BrowsePlaylists from '../src/pages/BrowsePlaylists'
import * as PlaylistPage from '../src/pages/PlaylistPage'
import * as Profile from '../src/pages/Profile'

describe('page stubs', () => {
  it('renders no output yet', () => {
    expect(BrowsePlaylists()).toBeUndefined()
  })

  it('exposes no runtime API from empty page modules', () => {
    expect(Object.keys(PlaylistPage)).toEqual([])
    expect(Object.keys(Profile)).toEqual([])
  })
})
