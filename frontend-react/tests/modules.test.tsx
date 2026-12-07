import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NeuroSelectionButton } from '@/pages/home/ui/modes/NeuroSelectionButton'
import { PlaylistSelectionButton } from '@/pages/home/ui/modes/PlaylistSelectionButton'
import { PlaylistBrowserMenu } from '@/pages/home/ui/playlists/PlaylistBrowserMenu'
import { ProfileMenuWithActions } from '@/pages/home/ui/profile/ProfileMenuWithActions'

const keycloak = vi.hoisted(() => ({
  authenticated: false,
  login: vi.fn(),
  userInfo: { preferredUsername: 'listener' } as Record<string, unknown>,
}))

vi.mock('@react-keycloak/web', () => ({
  useKeycloak: () => ({ keycloak, initialized: true }),
}))

describe('NeuroSelectionButton', () => {
  it('opens the neuro dialog and activates the mode after submitting a prompt', async () => {
    const onActivate = vi.fn()
    render(
      <NeuroSelectionButton
        neuroSubtitle="Скоро появится!"
        active={false}
        onActivate={onActivate}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Нейрорежим/ }))

    const prompt = await screen.findByRole('textbox', {
      name: /Задача для нейросети/,
    })
    fireEvent.change(prompt, { target: { value: 'rainy piano' } })
    fireEvent.click(screen.getByText('Начать'))

    expect(onActivate).toHaveBeenCalledTimes(1)
    await waitFor(() =>
      expect(
        screen.queryByRole('textbox', { name: /Задача для нейросети/ }),
      ).not.toBeInTheDocument(),
    )
  })

  it('reopens the dialog for an active mode and keeps it active when cancelled', async () => {
    const onActivate = vi.fn()
    render(
      <NeuroSelectionButton
        neuroSubtitle="Сейчас играет"
        active={true}
        onActivate={onActivate}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Нейрорежим/ }))

    expect(
      await screen.findByRole('textbox', { name: /Задача для нейросети/ }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByText('Отмена'))

    await waitFor(() =>
      expect(
        screen.queryByRole('textbox', { name: /Задача для нейросети/ }),
      ).not.toBeInTheDocument(),
    )
    expect(onActivate).not.toHaveBeenCalled()
  })
})

describe('PlaylistBrowserMenu', () => {
  it('opens and closes the playlist browser dialog', async () => {
    render(<PlaylistBrowserMenu content={<p>playlists content</p>} />)

    expect(screen.queryByText('playlists content')).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: 'Открыть обзор плейлистов' }),
    )
    expect(await screen.findByText('playlists content')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Закрыть'))
    await waitFor(() =>
      expect(screen.queryByText('playlists content')).not.toBeInTheDocument(),
    )
  })
})

describe('PlaylistSelectionButton', () => {
  it('opens the playlist dialog and activates the selected playlist', async () => {
    const onActivate = vi.fn()
    render(
      <PlaylistSelectionButton
        playlistTitle="Rock"
        playlistDescription="Выключено"
        playlistActive={false}
        onActivate={onActivate}
      />,
    )

    // The selection dialog must start closed.
    expect(screen.queryByText('Pop music')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Rock/ }))
    expect(await screen.findByText('Pop music')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Pop music'))

    expect(onActivate).toHaveBeenCalledTimes(1)
    await waitFor(() =>
      expect(screen.queryByText('Pop music')).not.toBeInTheDocument(),
    )
  })

  it('reopens the dialog for an active playlist and keeps it active when closed', async () => {
    const onActivate = vi.fn()
    render(
      <PlaylistSelectionButton
        playlistTitle="Rock"
        playlistDescription="Сейчас играет"
        playlistActive={true}
        onActivate={onActivate}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Rock/ }))

    expect(await screen.findByText('Pop music')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Закрыть'))

    await waitFor(() =>
      expect(screen.queryByText('Pop music')).not.toBeInTheDocument(),
    )
    expect(onActivate).not.toHaveBeenCalled()
  })
})

describe('ProfileMenuWithActions', () => {
  it('starts closed, opens the profile drawer and starts login', async () => {
    keycloak.authenticated = false
    render(<ProfileMenuWithActions />)

    // The drawer must not be visible before the profile icon is clicked.
    expect(screen.queryByText('Войти')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Открыть профиль' }))

    expect(await screen.findByText('Войти')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Войти'))

    expect(keycloak.login).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByText('Войти')).not.toBeInTheDocument())
  })
})
