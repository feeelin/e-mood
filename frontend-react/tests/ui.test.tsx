import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import IconWithSubtitle from '../src/ui/iconWithSubtitle/IconWithSubtitle'
import Logo from '../src/ui/logo/Logo'
import NeuroSelectionModal from '../src/ui/neuroSelectionModal/NeuroSelectionModal'
import PlaylistBrowserIcon from '../src/ui/playlistBrowserIcon/PlaylistBrowserIcon'
import PlaylistBrowserModal from '../src/ui/playlistBrowserModal/PlaylistBrowserModal'
import PlaylistSelectionModal from '../src/ui/playlistSelectionModal/PlaylistSelectionModal'
import ProfileDrawer from '../src/ui/profileDrawer/ProfileDrawer'
import ProfileIconButton from '../src/ui/profileIconButton/ProfileIconButton'
import TrackInfo from '../src/ui/trackInfo/TrackInfo'
import TrackSlider from '../src/ui/slider/TrackSlider'
import iconClasses from '../src/ui/iconWithSubtitle/IconWithSubtitle.module.css'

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
  it('toggles its active styling and calls the optional click handler', () => {
    const setActive = vi.fn()
    const onClick = vi.fn()
    const { container, rerender } = render(
      <IconWithSubtitle
        title="Mood"
        subtitle="Calm"
        icon="queue_music"
        active={false}
        setActive={setActive}
        onClick={onClick}
      />,
    )

    fireEvent.click(screen.getByRole('heading', { level: 2, name: 'Mood' }))
    expect(screen.getByText('Calm', { selector: 'p' })).toBeVisible()
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.getByText('queue_music').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )
    expect((container.firstElementChild as HTMLElement).className.split(' ')).toEqual([
      iconClasses.container,
    ])

    rerender(
      <IconWithSubtitle
        title="Mood"
        subtitle="Calm"
        icon="queue_music"
        active={true}
        setActive={setActive}
        onClick={onClick}
      />,
    )
    // Exact CSS-module tokens: a joined string (containeractive) would not match.
    expect(
      (container.firstElementChild as HTMLElement).className.split(' ').sort(),
    ).toEqual([iconClasses.container, iconClasses.active].sort())

    rerender(
      <IconWithSubtitle
        title="Mood"
        subtitle="Calm"
        icon="queue_music"
        active={false}
        setActive={setActive}
      />,
    )
    expect((container.firstElementChild as HTMLElement).className.split(' ')).toEqual([
      iconClasses.container,
    ])

    // Missing optional handler must not crash when clicked.
    expect(() => fireEvent.click(screen.getByText('Mood'))).not.toThrow()
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('Logo', () => {
  it('renders the brand mark', () => {
    const { container } = render(<Logo />)

    expect(container.querySelector('svg')).toBeInTheDocument()
  })
})

describe('NeuroSelectionModal', () => {
  it('submits a prompt and supports cancelling', async () => {
    const handleClose = vi.fn()
    render(
      <NeuroSelectionModal
        handleClickOpen={vi.fn()}
        handleClose={handleClose}
        open={true}
      />,
    )

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'rainy piano' } })

    const form = document.querySelector('form')!
    const submitEvent = new Event('submit', { bubbles: true, cancelable: true })
    form.dispatchEvent(submitEvent)

    expect(submitEvent.defaultPrevented).toBe(true)
    expect(handleClose).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(console.log).toHaveBeenCalledWith(undefined))

    fireEvent.click(screen.getByText('Отмена'))
    expect(handleClose).toHaveBeenCalledTimes(2)

    // Escape reaches the Dialog onClose callback.
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    // Baseline defect (mutation audit P1-6/P2-6): onClose *returns*
    // props.handleClose instead of invoking it, so Escape does not close.
    // Refactor should call handleClose() and this assertion should flip to 3.
    expect(handleClose).toHaveBeenCalledTimes(2)
  })

  it('stays closed when open is false', () => {
    render(
      <NeuroSelectionModal
        handleClickOpen={vi.fn()}
        handleClose={vi.fn()}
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

    fireEvent.click(screen.getByText('explore'))

    expect(open).toHaveBeenCalledTimes(1)
    expect(screen.getByText('explore').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )
    expect(console.log).toHaveBeenCalledTimes(1)
    expect(console.log).toHaveBeenCalledWith(expect.objectContaining({ type: 'click' }))
  })
})

describe('PlaylistBrowserModal', () => {
  it('closes through both close controls', () => {
    const handleClose = vi.fn()
    render(
      <PlaylistBrowserModal
        handleClickOpen={vi.fn()}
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
  })

  it('renders nothing visible while closed', () => {
    render(
      <PlaylistBrowserModal
        handleClickOpen={vi.fn()}
        handleClose={vi.fn()}
        open={false}
        content={<p>browser content</p>}
      />,
    )

    expect(screen.queryByText('browser content')).not.toBeInTheDocument()
  })
})

describe('PlaylistSelectionModal', () => {
  it('lists playlists and closes through both close controls', () => {
    const handleClose = vi.fn()
    render(
      <PlaylistSelectionModal
        handleClickOpen={vi.fn()}
        handleClose={handleClose}
        open={true}
      />,
    )

    expect(screen.getByText('Pop music')).toBeInTheDocument()
    expect(screen.getByText('Rock Classic')).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('close'))
    expect(handleClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByText('Закрыть'))
    expect(handleClose).toHaveBeenCalledTimes(2)
  })

  it('renders nothing visible while closed', () => {
    render(
      <PlaylistSelectionModal
        handleClickOpen={vi.fn()}
        handleClose={vi.fn()}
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
    const toggleDrawer = vi.fn(() => innerToggle)

    render(
      <ProfileDrawer
        open={true}
        setOpen={vi.fn()}
        toggleDrawer={toggleDrawer}
        authAction={authAction}
      />,
    )

    const paper = document.querySelector('.MuiDrawer-paper')!
    expect(paper.className).toContain('MuiDrawer-paperAnchorRight')

    fireEvent.click(screen.getByText('Войти'))
    expect(authAction).toHaveBeenCalledTimes(1)
    expect(innerToggle).toHaveBeenCalled()
    expect(console.log).toHaveBeenCalledTimes(1)
    expect(console.log).toHaveBeenCalledWith(expect.objectContaining({ type: 'click' }))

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
        setOpen={vi.fn()}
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

    fireEvent.click(screen.getByText('account_circle'))

    expect(open).toHaveBeenCalledTimes(1)
    expect(screen.getByText('account_circle').className.split(' ')).toContain(
      'MuiIcon-fontSizeLarge',
    )
  })
})

describe('TrackSlider', () => {
  it('renders the duration-derived range and marks', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<TrackSlider duration={125_000} />)

    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-valuemax', '125')
    expect(document.querySelector('.MuiSlider-root')?.className).toContain(
      'MuiSlider-colorSecondary',
    )
    expect(screen.getByText('0:00')).toBeInTheDocument()
    // Baseline defect (mutation audit P2-1): 125_000 ms renders 2:20 instead
    // of 2:05 because seconds use the raw millisecond remainder.
    expect(screen.getByText('2:20')).toBeInTheDocument()
    expect(console.log).toHaveBeenCalledWith([
      { value: 0, label: '0:00' },
      { value: 125, label: '2:20' },
    ])
    error.mockRestore()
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
