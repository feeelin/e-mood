import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NeuroSelectionModal } from '@/pages/home/ui/modes/NeuroSelectionModal'
import { PlaylistSelectionModal } from '@/pages/home/ui/modes/PlaylistSelectionModal'
import { PlaylistBrowserIcon } from '@/pages/home/ui/playlists/PlaylistBrowserIcon'
import { PlaylistBrowserModal } from '@/pages/home/ui/playlists/PlaylistBrowserModal'
import { ProfileDrawer } from '@/pages/home/ui/profile/ProfileDrawer'
import { ProfileIconButton } from '@/pages/home/ui/profile/ProfileIconButton'
import {
  IconWithSubtitle,
} from '@/pages/home/ui/modes/IconWithSubtitle'
import { Logo } from '@/pages/home/ui/header/Logo'
import { TrackInfo } from '@/pages/home/ui/player/TrackInfo'
import iconClasses from '@/pages/home/ui/modes/IconWithSubtitle.module.css'

const keycloakState = vi.hoisted(() => ({ authenticated: false }))

vi.mock('@react-keycloak/web', () => ({
  useKeycloak: () => ({
    keycloak: {
      get authenticated() {
        return keycloakState.authenticated
      },
    },
    initialized: true,
  }),
}))

describe('IconWithSubtitle', () => {
  it('is a dialog-launching button that announces its state', () => {
    const onClick = vi.fn()
    const { rerender } = render(
      <IconWithSubtitle
        title="Mood"
        subtitle="Calm"
        icon="queue_music"
        active={false}
        expanded={false}
        onClick={onClick}
      />,
    )

    const control = screen.getByRole('button', { name: 'Mood. Calm' })
    expect(control.tagName).toBe('BUTTON')
    expect(control).toHaveAttribute('aria-haspopup', 'dialog')
    expect(control).toHaveAttribute('aria-expanded', 'false')
    expect(control).not.toHaveAttribute('aria-pressed')
    expect(control.className.split(' ')).toEqual([iconClasses.container])
    expect(screen.getByText('Calm')).toBeVisible()
    expect(screen.getByText('queue_music').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )

    fireEvent.click(control)
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <IconWithSubtitle
        title="Mood"
        subtitle="Сейчас играет"
        icon="queue_music"
        active={true}
        expanded={true}
        onClick={onClick}
      />,
    )
    const activeControl = screen.getByRole('button', {
      name: 'Mood. Сейчас играет',
    })
    expect(activeControl).toHaveAttribute('aria-expanded', 'true')
    expect(activeControl.className.split(' ').sort()).toEqual(
      [iconClasses.container, iconClasses.active].sort(),
    )
  })
})

describe('Logo', () => {
  it('renders the brand mark', () => {
    const { container } = render(<Logo />)

    expect(container.querySelector('svg')).toBeInTheDocument()
  })
})

describe('NeuroSelectionModal', () => {
  it('submits the prompt value and supports cancelling and Escape', async () => {
    const handleClose = vi.fn()
    const onSubmit = vi.fn()
    render(
      <NeuroSelectionModal
        handleClose={handleClose}
        onSubmit={onSubmit}
        open={true}
      />,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '  rainy piano  ' },
    })
    expect(fireEvent.submit(document.querySelector('form')!)).toBe(false)

    expect(onSubmit).toHaveBeenCalledWith('rainy piano')
    expect(handleClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByText('Отмена'))
    expect(handleClose).toHaveBeenCalledTimes(2)

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(handleClose).toHaveBeenCalledTimes(3)
  })

  it('shows visible validation for a whitespace-only prompt', () => {
    const handleClose = vi.fn()
    const onSubmit = vi.fn()
    render(
      <NeuroSelectionModal
        handleClose={handleClose}
        onSubmit={onSubmit}
        open={true}
      />,
    )
    const form = document.querySelector('form')!
    const prompt = screen.getByRole('textbox')

    fireEvent.change(prompt, { target: { value: '   ' } })
    expect(fireEvent.submit(form)).toBe(false)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(handleClose).not.toHaveBeenCalled()
    expect(
      screen.getByText('Введите запрос для нейросети'),
    ).toBeInTheDocument()

    fireEvent.change(prompt, { target: { value: 'ambient' } })
    expect(
      screen.queryByText('Введите запрос для нейросети'),
    ).not.toBeInTheDocument()

    fireEvent.submit(form)
    expect(onSubmit).toHaveBeenCalledWith('ambient')
  })

  it('normalizes a missing prompt to an empty value and shows validation', () => {
    const handleClose = vi.fn()
    const onSubmit = vi.fn()
    render(
      <NeuroSelectionModal
        handleClose={handleClose}
        onSubmit={onSubmit}
        open={true}
      />,
    )
    const prompt = screen.getByRole('textbox')
    prompt.removeAttribute('name')

    fireEvent.submit(document.querySelector('form')!)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(handleClose).not.toHaveBeenCalled()
    expect(
      screen.getByText('Введите запрос для нейросети'),
    ).toBeInTheDocument()
  })

  it('stays closed when open is false', () => {
    render(
      <NeuroSelectionModal
        handleClose={vi.fn()}
        onSubmit={vi.fn()}
        open={false}
      />,
    )

    expect(screen.queryByText('Задача для нейросети')).not.toBeInTheDocument()
  })
})

describe('PlaylistBrowserIcon', () => {
  it('opens the browser when clicked', () => {
    const open = vi.fn()
    render(<PlaylistBrowserIcon open={open} />)

    fireEvent.click(
      screen.getByRole('button', { name: 'Открыть обзор плейлистов' }),
    )

    expect(open).toHaveBeenCalledTimes(1)
    expect(screen.getByText('explore').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )
  })
})

describe('PlaylistBrowserModal', () => {
  it('closes through both close controls and Escape', () => {
    const handleClose = vi.fn()
    render(
      <PlaylistBrowserModal
        handleClose={handleClose}
        open={true}
        content={<p>browser content</p>}
      />,
    )

    expect(screen.getByText('browser content')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('close'))
    expect(handleClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByText('Закрыть'))
    expect(handleClose).toHaveBeenCalledTimes(2)

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(handleClose).toHaveBeenCalledTimes(3)
  })

  it('renders nothing visible while closed', () => {
    render(
      <PlaylistBrowserModal
        handleClose={vi.fn()}
        open={false}
        content={<p>browser content</p>}
      />,
    )

    expect(screen.queryByText('browser content')).not.toBeInTheDocument()
  })
})

describe('PlaylistSelectionModal', () => {
  it('lists playlists and closes through its controls', () => {
    const handleClose = vi.fn()
    const onSelect = vi.fn()
    render(
      <PlaylistSelectionModal
        handleClose={handleClose}
        onSelect={onSelect}
        open={true}
      />,
    )

    expect(screen.getByText('Pop music')).toBeInTheDocument()
    expect(screen.getByText('Rock Classic')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Pop music'))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(handleClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByLabelText('close'))
    expect(handleClose).toHaveBeenCalledTimes(2)

    fireEvent.click(screen.getByText('Закрыть'))
    expect(handleClose).toHaveBeenCalledTimes(3)

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(handleClose).toHaveBeenCalledTimes(4)
  })

  it('renders nothing visible while closed', () => {
    render(
      <PlaylistSelectionModal
        handleClose={vi.fn()}
        onSelect={vi.fn()}
        open={false}
      />,
    )

    expect(screen.queryByText('Pop music')).not.toBeInTheDocument()
  })
})

describe('ProfileDrawer', () => {
  it('offers login for anonymous visitors', () => {
    keycloakState.authenticated = false
    const authAction = vi.fn()
    const innerToggle = vi.fn()
    const toggleDrawer = vi.fn((value: boolean) => {
      void value
      return innerToggle
    })

    render(
      <ProfileDrawer
        open={true}
        toggleDrawer={toggleDrawer}
        authAction={authAction}
      />,
    )

    const paper = document.querySelector('.MuiDrawer-paper')!
    expect(paper.className).toContain('MuiDrawer-paperAnchorRight')

    fireEvent.click(screen.getByText('Войти'))
    expect(authAction).toHaveBeenCalledTimes(1)
    expect(innerToggle).toHaveBeenCalled()

    // Every close request must pass false; a true argument would open the drawer.
    expect(toggleDrawer).toHaveBeenCalled()
    expect(toggleDrawer.mock.calls.every(([value]) => value === false)).toBe(true)

    const box = screen.getByText('Войти').closest('div[role="presentation"]')!
    fireEvent.click(box)
    expect(innerToggle).toHaveBeenCalledTimes(2)
  })

  it('offers playlist management and logout for authenticated users', () => {
    keycloakState.authenticated = true
    render(
      <ProfileDrawer
        open={true}
        toggleDrawer={vi.fn(() => vi.fn())}
        authAction={vi.fn()}
      />,
    )

    expect(screen.getByText('Управление плейлистами')).toBeInTheDocument()
    expect(screen.getByText('Выйти')).toBeInTheDocument()
    expect(screen.queryByText('Войти')).not.toBeInTheDocument()
  })
})

describe('ProfileIconButton', () => {
  it('opens the profile when clicked', () => {
    const open = vi.fn()
    render(<ProfileIconButton open={open} />)

    fireEvent.click(screen.getByRole('button', { name: 'Открыть профиль' }))

    expect(open).toHaveBeenCalledTimes(1)
    expect(screen.getByText('account_circle').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )
  })
})

describe('TrackInfo', () => {
  it('shows the title and performer', () => {
    render(<TrackInfo title="Song" performer="Band" />)

    expect(
      screen.getByRole('heading', { level: 6, name: 'Song' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Band').tagName).toBe('P')
  })
})
