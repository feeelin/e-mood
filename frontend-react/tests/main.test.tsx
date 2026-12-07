import { act, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const Keycloak = vi.hoisted(() => vi.fn())
const createTheme = vi.hoisted(() => vi.fn())
const providerProps = vi.hoisted(() => ({
  current: undefined as Record<string, unknown> | undefined,
}))

vi.mock('keycloak-js', () => ({ default: Keycloak }))

vi.mock('@mui/material', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mui/material')>()
  createTheme.mockImplementation(actual.createTheme)
  return { ...actual, createTheme }
})

vi.mock('@react-keycloak/web', () => ({
  ReactKeycloakProvider: (props: {
    onEvent: (event: string) => void
    onTokens: (tokens: { token?: string }) => void
    children: React.ReactNode
  }) => {
    providerProps.current = props as unknown as Record<string, unknown>
    props.onEvent('onReady')
    props.onTokens({ token: 'abcdefghijklmnopqrstuvwxyz' })
    props.onTokens({ token: undefined })
    return props.children
  },
}))

vi.mock('@/pages/home', () => ({
  HomePage: () => <div>app under test</div>,
}))

describe('application entrypoint', () => {
  it('creates the keycloak client, provider config, dark theme and root render', async () => {
    document.body.innerHTML = '<div id="root"></div>'

    await act(async () => {
      await import('../src/app/main.tsx')
    })

    expect(Keycloak).toHaveBeenCalledWith({
      clientId: 'tulahack-client',
      realm: 'tulahack',
      url: 'https://keycloak.eureka-team.ru',
    })
    expect(providerProps.current?.initOptions).toStrictEqual({
      onLoad: 'check-sso',
      responseMode: 'query',
      pkceMethod: 'S256',
    })
    expect(providerProps.current?.authClient).toBeDefined()

    expect(createTheme).toHaveBeenCalledWith({
      palette: {
        mode: 'dark',
        secondary: { main: '#004f4e' },
        contrastThreshold: 3,
        tonalOffset: 0.2,
      },
    })
    expect(screen.getByText('app under test')).toBeInTheDocument()
    expect(console.log).toHaveBeenCalledWith('onKeycloakEvent', 'onReady')
    expect(console.log).toHaveBeenCalledWith(
      'onKeycloakTokens fired, received tokens',
      'abcdefghij...',
    )
    expect(console.log).toHaveBeenCalledWith(
      'onKeycloakTokens fired, received tokens',
      'undefined...',
    )
  })
})
