import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import NeuroSelectionButton from '../src/modules/neuroSelectionButton/NeuroSelectionButton'
import PlaylistBrowserMenu from '../src/modules/playlistBrowserMenu/PlaylistBrowserMenu'
import PlaylistSelectionButton from '../src/modules/playlistSelectionButton/PlaylistSelectionButton'
import ProfileMenuWithActions from '../src/modules/profileMenuWithActions/ProfileMenuWIthActions'

const keycloak = vi.hoisted(() => ({
  authenticated: false,
  login: vi.fn(),
  userInfo: { preferredUsername: 'listener' } as Record<string, unknown>,
}))

vi.mock('@react-keycloak/web', () => ({
  useKeycloak: () => ({ keycloak, initialized: true }),
}))

describe('NeuroSelectionButton', () => {
  it('opens the neuro modal state when the button is clicked', () => {
    render(
      <NeuroSelectionButton
        neuroSubtitle="Скоро появится!"
        active={false}
        setActive={vi.fn()}
      />,
    )

    expect(screen.getByText('Нейрорежим')).toBeInTheDocument()
    expect(screen.getByText('smart_toy')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Нейрорежим'))

    expect(screen.queryByText('Задача для нейросети')).not.toBeInTheDocument()
  })
})

describe('PlaylistBrowserMenu', () => {
  it('opens and closes the playlist browser dialog', async () => {
    render(
      <PlaylistBrowserMenu content={<p>playlists content</p>} />,
    )

    expect(screen.queryByText('playlists content')).not.toBeInTheDocument()

    fireEvent.click(screen.getByText('explore'))
    expect(await screen.findByText('playlists content')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Закрыть'))
    await waitFor(() =>
      expect(screen.queryByText('playlists content')).not.toBeInTheDocument(),
    )
  })
})

describe('PlaylistSelectionButton', () => {
  it('opens and closes the playlist selection dialog', async () => {
    render(
      <PlaylistSelectionButton
        playlistTitle="Rock"
        playlistDescription="Выключено"
        playlistActive={false}
        setActive={vi.fn()}
      />,
    )

    // The selection dialog must start closed.
    expect(screen.queryByText('Pop music')).not.toBeInTheDocument()

    fireEvent.click(screen.getByText('Rock'))

    expect(await screen.findByText('Pop music')).toBeInTheDocument()
    expect(screen.getByText('Rock Classic')).toBeInTheDocument()
    expect(screen.getByText('queue_music')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Закрыть'))
    await waitFor(() =>
      expect(screen.queryByText('Pop music')).not.toBeInTheDocument(),
    )
  })
})

describe('ProfileMenuWithActions', () => {
  it('starts closed, opens the profile drawer and starts login', async () => {
    keycloak.authenticated = false
    render(<ProfileMenuWithActions />)

    // The drawer must not be visible before the profile icon is clicked.
    expect(screen.queryByText('Войти')).not.toBeInTheDocument()
    expect(console.log).toHaveBeenCalledWith(keycloak.userInfo)

    fireEvent.click(screen.getByText('account_circle'))

    expect(await screen.findByText('Войти')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Войти'))

    expect(keycloak.login).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByText('Войти')).not.toBeInTheDocument())
  })

  it('re-reads keycloak user info when authentication changes', async () => {
    keycloak.authenticated = false
    const { rerender } = render(<ProfileMenuWithActions />)
    const initialCalls = vi.mocked(console.log).mock.calls.length

    keycloak.authenticated = true
    rerender(<ProfileMenuWithActions />)

    await waitFor(() =>
      expect(vi.mocked(console.log).mock.calls.length).toBeGreaterThan(initialCalls),
    )
  })
})
